import Header from "../components/Header.jsx";
import Sidebar from "../components/Sidebar.jsx";

function AdminLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-layout__main">
        <Header title="ระบบผู้ดูแล" />
        {children}
      </div>
    </div>
  );
}

export default AdminLayout;
