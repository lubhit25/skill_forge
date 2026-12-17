
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "../styles/Layout.css";
function Layout({ children, title }) {
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="main-content">

        <Navbar title={title} />

        <div className="page-content">
          {children}
        </div>

      </main>

    </div>
  );
}

export default Layout;
