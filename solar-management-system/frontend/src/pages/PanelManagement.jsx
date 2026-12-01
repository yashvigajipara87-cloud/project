
import { useEffect, useState } from "react";
import axios from "axios";
import "./PanelManagement.css";

const API = "https://solar-management-backend-b0k7.onrender.com/api/panels";

function PanelManagement() {
  const [panels, setPanels] = useState([]);

  const [form, setForm] = useState({
    panelName: "",
    capacity: "",
    price: "",
    description: "",
  });

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Admin authentication
  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch all solar panels
  const fetchPanels = async () => {
    try {
      setLoading(true);

      const res = await axios.get(API);
      setPanels(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load solar panel records.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPanels();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update panel
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const panelData = {
        panelName: form.panelName,
        capacity: Number(form.capacity),
        price: Number(form.price),
        description: form.description,
      };

      if (editId) {
        await axios.put(
          `${API}/${editId}`,
          panelData,
          getAuthConfig()
        );

        alert("Panel updated successfully!");
      } else {
        await axios.post(
          API,
          panelData,
          getAuthConfig()
        );

        alert("Panel added successfully!");
      }

      setForm({
        panelName: "",
        capacity: "",
        price: "",
        description: "",
      });

      setEditId(null);
      fetchPanels();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Operation failed. Please login as Admin."
      );

      console.error(err);
    }
  };

  // Edit panel
  const handleEdit = (panel) => {
    setForm({
      panelName: panel.panelName || "",
      capacity: panel.capacity || "",
      price: panel.price || "",
      description: panel.description || "",
    });

    setEditId(panel._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete panel
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this panel?")) {
      return;
    }

    try {
      setError("");

      await axios.delete(
        `${API}/${id}`,
        getAuthConfig()
      );

      alert("Panel deleted successfully!");
      fetchPanels();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Delete failed. Please login as Admin."
      );

      console.error(err);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setForm({
      panelName: "",
      capacity: "",
      price: "",
      description: "",
    });

    setEditId(null);
    setError("");
  };

  return (
    <div className="panel-management">

      {/* HEADER */}
      <div className="panel-header">
        <h1>Solar Panel Management</h1>
        <p>Manage your solar panel products efficiently.</p>
      </div>

      {/* ADD / UPDATE PANEL FORM */}
      <div className="panel-form-container">

        <h2>
          {editId ? "Update Solar Panel" : "Add Solar Panel"}
        </h2>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="panel-form">

          <input
            type="text"
            name="panelName"
            placeholder="Panel Name"
            value={form.panelName}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="capacity"
            placeholder="Capacity (kW)"
            value={form.capacity}
            onChange={handleChange}
            min="0.1"
            step="0.1"
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price (₹)"
            value={form.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />

          <textarea
            name="description"
            placeholder="Panel Description"
            value={form.description}
            onChange={handleChange}
          />

          <div className="form-buttons">

            <button type="submit">
              {editId ? "Update Panel" : "Add Panel"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={handleCancel}
                className="cancel-btn"
              >
                Cancel
              </button>
            )}

          </div>
        </form>
      </div>

      {/* SOLAR PANEL RECORDS */}
      <div className="panel-table-container">

        <h2>Solar Panel Records</h2>

        {loading ? (
          <p>Loading records...</p>
        ) : panels.length === 0 ? (
          <p>No solar panel records found.</p>
        ) : (

          <div className="table-responsive">

            <table className="panel-table">

              <thead>
                <tr>
                  <th>Panel Name</th>
                  <th>Capacity</th>
                  <th>Price</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {panels.map((panel) => (

                  <tr key={panel._id}>

                    <td>{panel.panelName}</td>

                    <td>{panel.capacity} kW</td>

                    <td>
                      ₹{Number(panel.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{panel.description || "N/A"}</td>

                    <td>
                      <div className="action-buttons">

                        <button
                          type="button"
                          onClick={() => handleEdit(panel)}
                          className="edit-btn"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(panel._id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default PanelManagement;
