import AdminOrderManagement from "./AdminOrderManagement";
import BillingManagement from "./BillingManagement";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PanelManagement from "./PanelManagement";
import "./Dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user || user.role !== "admin") {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>SolarSmart Admin</h1>
          <p>Admin Dashboard</p>
        </div>

        <div className="dashboard-user">
          <span>Admin</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-welcome">
          <h2>Welcome,Admin</h2>
          <p>Manage your solar panel records below.</p>
        </div>

        <PanelManagement />
        <BillingManagement />
        <AdminOrderManagement />
      </main>
    </div>
  );
}

export default AdminDashboard;
