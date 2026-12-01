
import React, { useEffect, useState } from "react";
import axios from "axios";
import { ShoppingCart, RefreshCw, Sun } from "lucide-react";
import "./CustomerShop.css";

const PANEL_API = "https://solar-management-backend-35g3.onrender.com/api/panels";
const ORDER_API = "https://solar-management-backend-35g3.onrender.com/api/orders";

function CustomerShop() {
  const [panels, setPanels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderingId, setOrderingId] = useState(null);

  // Custom panel form state
  const [customPanel, setCustomPanel] = useState({
    panelName: "",
    capacity: "",
    price: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch available solar panels
  const fetchPanels = async () => {
    try {
      setLoading(true);

      const response = await axios.get(PANEL_API);
      setPanels(response.data);
    } catch (error) {
      console.error(error);
      alert("Unable to load solar panels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPanels();
  }, []);

  // Place normal order
  const handleOrder = async (panel) => {
    const confirmed = window.confirm(
      `Do you want to order ${panel.panelName} for ₹${Number(
        panel.price
      ).toLocaleString("en-IN")}?`
    );

    if (!confirmed) return;

    try {
      setOrderingId(panel._id);

      const response = await axios.post(
        ORDER_API,
        { panelId: panel._id },
        getAuthConfig()
      );

      alert(response.data.message || "Order placed successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to place order");
    } finally {
      setOrderingId(null);
    }
  };

  // Handle custom form input
  const handleCustomChange = (e) => {
    const { name, value } = e.target;

    setCustomPanel((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit custom solar panel request
  const handleCustomSubmit = async (e) => {
    e.preventDefault();

    const capacity = Number(customPanel.capacity);
    const price = Number(customPanel.price);

    if (
      !customPanel.panelName.trim() ||
      !Number.isFinite(capacity) ||
      !Number.isFinite(price) ||
      capacity < 0.1 ||
      price < 0
    ) {
      alert("Please enter valid panel details");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.post(
        ORDER_API,
        {
          panelName: customPanel.panelName.trim(),
          capacity,
          price,
        },
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Custom solar panel request submitted successfully!"
      );

      setCustomPanel({
        panelName: "",
        capacity: "",
        price: "",
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to submit custom panel request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="customer-shop">
      <div className="shop-header">
        <div>
          <div className="shop-heading-icon">
            <Sun size={26} />
          </div>

          <h1>Solar Panel Shop</h1>

          <p>Choose the solar panel that suits your needs.</p>
        </div>

        <button className="shop-refresh" onClick={fetchPanels}>
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="shop-banner">
        <div>
          <h2>Power Your Home with Solar Energy</h2>
          <p>
            Explore our available solar panels and place your order
            directly.
          </p>
        </div>

        <Sun size={65} className="shop-banner-icon" />
      </div>

      {/* CUSTOM SOLAR PANEL REQUEST FORM */}
      <section className="custom-panel-section">
        <div className="custom-panel-heading">
          <div>
            <h2>Request Your Custom Solar Panel</h2>
            <p>
              Can't find the panel you need? Enter your own panel
              requirements here.
            </p>
          </div>

          <Sun size={35} />
        </div>

        <form onSubmit={handleCustomSubmit} className="custom-panel-form">
          <div className="custom-form-group">
            <label htmlFor="panelName">Solar Panel Name</label>
            <input
              id="panelName"
              type="text"
              name="panelName"
              placeholder="Example: Premium Solar Panel"
              value={customPanel.panelName}
              onChange={handleCustomChange}
              required
              maxLength={100}
            />
          </div>

          <div className="custom-form-group">
            <label htmlFor="capacity">Capacity (kW)</label>
            <input
              id="capacity"
              type="number"
              name="capacity"
              placeholder="Example: 5"
              min="0.1"
              step="0.1"
              value={customPanel.capacity}
              onChange={handleCustomChange}
              required
            />
          </div>

          <div className="custom-form-group">
            <label htmlFor="price">Your Expected Price (₹)</label>
            <input
              id="price"
              type="number"
              name="price"
              placeholder="Example: 50000"
              min="0"
              step="0.01"
              value={customPanel.price}
              onChange={handleCustomChange}
              required
            />
          </div>

          <button
            type="submit"
            className="custom-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Custom Request"}
          </button>
        </form>

        <p className="custom-panel-note">
          Your request will be sent to the admin for review.
          A bill will be generated after admin approval.
        </p>
      </section>

      {/* AVAILABLE SOLAR PANELS */}
      <div className="available-panel-heading">
        <h2>Available Solar Panels</h2>
        <p>Choose from our existing solar panel collection.</p>
      </div>

      {loading ? (
        <div className="shop-message">Loading solar panels...</div>
      ) : panels.length === 0 ? (
        <div className="shop-message">
          <Sun size={40} />
          <h3>No solar panels available</h3>
          <p>Please check again later.</p>
        </div>
      ) : (
        <div className="panel-shop-grid">
          {panels.map((panel) => (
            <div className="shop-panel-card" key={panel._id}>
              <div className="shop-panel-icon">
                <Sun size={42} />
              </div>

              <div className="shop-panel-content">
                <h3>{panel.panelName}</h3>

                <span className="panel-capacity">
                  {panel.capacity} kW Capacity
                </span>

                <p className="panel-description">
                  {panel.description ||
                    "Solar panel for solar energy generation."}
                </p>

                <div className="panel-price">
                  ₹{Number(panel.price).toLocaleString("en-IN")}
                </div>

                <button
                  className="order-now-btn"
                  onClick={() => handleOrder(panel)}
                  disabled={orderingId === panel._id}
                >
                  <ShoppingCart size={18} />

                  {orderingId === panel._id
                    ? "Ordering..."
                    : "Order Now"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerShop;
