
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://solar-management-backend-35g3.onrender.com/api/orders";

function AdminOrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get admin token
  const getToken = () => {
    return localStorage.getItem("token");
  };

  // Axios headers
  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL, getHeaders());

      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
      alert(
        error.response?.data?.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Approve or reject order
  const updateStatus = async (id, status) => {
    try {
      const response = await axios.put(
        `${API_URL}/${id}/status`,
        { status },
        getHeaders()
      );

      if (status === "Approved") {
        alert(
          response.data.message ||
            "Order approved and bill generated successfully!"
        );

        // Refresh Billing Management
        window.dispatchEvent(new Event("billsUpdated"));
      } else {
        alert(response.data.message || "Order rejected successfully!");
      }

      // Refresh orders
      fetchOrders();
    } catch (error) {
      console.error("Error updating order:", error);

      alert(
        error.response?.data?.message || "Failed to update order."
      );
    }
  };

  // Delete order
  const deleteOrder = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`, getHeaders());

      alert("Order deleted successfully!");

      fetchOrders();
    } catch (error) {
      console.error("Error deleting order:", error);

      alert(
        error.response?.data?.message || "Failed to delete order."
      );
    }
  };

  return (
    <div className="admin-order-management">
      <h2>Customer Orders</h2>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No customer orders found.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "15px",
            }}
          >
            <thead>
              <tr>
                <th style={cellStyle}>Customer</th>
                <th style={cellStyle}>Email</th>
                <th style={cellStyle}>Panel Name</th>
                <th style={cellStyle}>Capacity</th>
                <th style={cellStyle}>Price</th>
                <th style={cellStyle}>Order Status</th>
                <th style={cellStyle}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td style={cellStyle}>
                    {order.customerId?.name || "N/A"}
                  </td>

                  <td style={cellStyle}>
                    {order.customerId?.email || "N/A"}
                  </td>

                  <td style={cellStyle}>
                    {order.panelName}
                  </td>

                  <td style={cellStyle}>
                    {order.capacity} kW
                  </td>

                  <td style={cellStyle}>
                    ₹{Number(order.price || 0).toLocaleString("en-IN")}
                  </td>

                  <td style={cellStyle}>
                    <span
                      style={{
                        color:
                          order.status === "Approved"
                            ? "green"
                            : order.status === "Rejected"
                            ? "red"
                            : "#d97706",
                        fontWeight: "bold",
                      }}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td style={cellStyle}>
                    {order.status === "Pending" ? (
                      <>
                        <button
                          onClick={() =>
                            updateStatus(order._id, "Approved")
                          }
                          style={approveButton}
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            updateStatus(order._id, "Rejected")
                          }
                          style={rejectButton}
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span style={{ marginRight: "8px" }}>
                        {order.status}
                      </span>
                    )}

                    <button
                      onClick={() => deleteOrder(order._id)}
                      style={deleteButton}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const cellStyle = {
  border: "1px solid #ddd",
  padding: "10px",
  textAlign: "left",
};

const approveButton = {
  backgroundColor: "#16a34a",
  color: "white",
  border: "none",
  padding: "7px 12px",
  margin: "3px",
  borderRadius: "5px",
  cursor: "pointer",
};

const rejectButton = {
  backgroundColor: "#dc2626",
  color: "white",
  border: "none",
  padding: "7px 12px",
  margin: "3px",
  borderRadius: "5px",
  cursor: "pointer",
};

const deleteButton = {
  backgroundColor: "#555",
  color: "white",
  border: "none",
  padding: "7px 12px",
  margin: "3px",
  borderRadius: "5px",
  cursor: "pointer",
};

export default AdminOrderManagement;
