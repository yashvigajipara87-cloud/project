import CustomerShop from "./CustomerShop";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function CustomerDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user || user.role !== "customer") {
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
          <h1>SolarSmart</h1>
          <p>Customer Dashboard</p>
        </div>

        <div className="dashboard-user">
          <span>{user?.name || "Customer"}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="customer-content">
        <section className="customer-welcome">
          <h2>Welcome, {user?.name || "Customer"}!</h2>
          <p>Welcome to your SolarSmart customer dashboard.</p>
        </section>

        <section className="customer-card-grid">
          <article className="customer-card">
            <div className="customer-card-icon">☀️</div>
            <h3>Solar Solutions</h3>
            <p>
              Explore solar panel solutions for your home
              and business.
            </p>
          </article>

          <article className="customer-card">
            <div className="customer-card-icon">👤</div>
            <h3>My Account</h3>
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
          </article>

          <article className="customer-card">
            <div className="customer-card-icon">🌱</div>
            <h3>Clean Energy</h3>
            <p>
              Discover the benefits of renewable solar energy.
            </p>
          </article>
        </section>
        <CustomerShop />
     </main>
    </div>
  );
}

export default CustomerDashboard;
