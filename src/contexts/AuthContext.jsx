import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getSession, getUserProfile, loginUser, logoutUser, registerUser,
} from "../lib/auth.js";
import { supabase } from "../lib/supabase.js";

const AuthContext = createContext(null);
const roles = new Set(["user", "expert", "admin"]);
const authTimeoutMs = 15000;

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    session: null, account: null, revision: 0, ready: false, error: "",
  });
  const [profileResult, setProfileResult] = useState(null);
  const [profileRevision, setProfileRevision] = useState(0);
  const [sessionRevision, setSessionRevision] = useState(0);
  const { session, account } = auth;

  useEffect(() => {
    let active = true;
    let receivedEvent = false;
    let sessionTimer;

    function applySession(candidate) {
      const nextSession = candidate?.user?.email_confirmed_at ? candidate : null;
      if (!active) return;
      clearTimeout(sessionTimer);
      setAuth((previous) => {
        const id = nextSession?.user?.id;
        const changed = previous.account?.id !== id;
        const revision = previous.revision + Number(changed);
        return {
          session: nextSession,
          account: changed ? (id ? { id, revision } : null) : previous.account,
          revision,
          ready: true,
          error: "",
        };
      });
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "INITIAL_SESSION" || !active) return;
      receivedEvent = true;
      // Supabase holds its auth lock here. Profile requests run in a separate effect.
      applySession(nextSession);
    });

    function failSessionCheck() {
      if (active && !receivedEvent) {
        setAuth({
          session: null, account: null, revision: 0, ready: true,
          error: "ตรวจสอบการเข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่",
        });
      }
    }

    sessionTimer = setTimeout(failSessionCheck, authTimeoutMs);
    getSession().then((nextSession) => {
      if (!receivedEvent) applySession(nextSession);
    }).catch(() => {
      clearTimeout(sessionTimer);
      failSessionCheck();
    });

    return () => {
      active = false;
      clearTimeout(sessionTimer);
      subscription.unsubscribe();
    };
  }, [sessionRevision]);

  useEffect(() => {
    if (!account) {
      setProfileResult(null);
      return;
    }
    const controller = new AbortController();
    const finish = (profile, error = "") => {
      clearTimeout(profileTimer);
      if (!controller.signal.aborted) {
        setProfileResult({ account, profileRevision, profile, error });
      }
    };
    const profileTimer = setTimeout(() => {
      finish(null, "โหลดโปรไฟล์นานเกินไป กรุณาลองใหม่");
      controller.abort();
    }, authTimeoutMs);

    getUserProfile(account.id, controller.signal).then((profile) => {
      if (profile?.id === account.id && roles.has(profile.role)) {
        finish(profile);
      } else {
        finish(null, "ไม่พบโปรไฟล์หรือสิทธิ์ของบัญชีนี้ กรุณาลองใหม่หรือติดต่อผู้ดูแลระบบ");
      }
    }).catch(() => {
      finish(null, "โหลดโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่");
    });
    return () => {
      clearTimeout(profileTimer);
      controller.abort();
    };
  }, [account, profileRevision]);

  const currentProfile = profileResult && profileResult.account === account &&
    (profileResult.profileRevision === profileRevision || profileResult.profile) ? profileResult : null;
  const profile = currentProfile?.profile ?? null;

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      session,
      profile,
      role: profile?.role ?? null,
      accountRevision: account?.revision,
      loading: !auth.ready || Boolean(account && !currentProfile),
      error: auth.error || currentProfile?.error || "",
      login: loginUser,
      register: registerUser,
      logout: logoutUser,
      refreshProfile: () => setProfileRevision((value) => value + 1),
      retrySession: () => {
        setAuth((previous) => ({ ...previous, ready: false, error: "" }));
        setSessionRevision((value) => value + 1);
      },
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
