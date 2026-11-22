function Sidebar() {
  return (
    <aside className="sidebar">
      <a href="/" className="sidebar__brand">
        Lalah
      </a>
      <nav aria-label="เมนูหลัก" className="sidebar__nav">
        <a href="/">หน้าหลัก</a>
        <a href="/admin">ผู้ดูแลระบบ</a>
      </nav>
    </aside>
  );
}

export default Sidebar;
