import Header from "../components/Header.jsx";
import Sidebar from "../components/Sidebar.jsx";

function UserLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-layout__main">
        <Header title="หน้าสำหรับผู้ใช้" />
        {children}
      </div>
    </div>
  );
}

export default UserLayout;
