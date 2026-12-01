
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Trash2,
  RefreshCw,
  Eye,
  Printer,
  X,
} from "lucide-react";
import "./BillingManagement.css";

const API = "https://solar-management-backend-35g3.onrender.com/api/bills";
const GST_RATE = 0.12;

function BillingManagement() {
  const [bills, setBills] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);

  const [form, setForm] = useState({
    customerId: "",
    panelName: "",
    capacity: "",
    price: "",
  });

  const [loading, setLoading] = useState(false);

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // GST calculation
  const getBillAmounts = (bill) => {
    const subtotal = Number(bill.price || 0);
    const gst = subtotal * GST_RATE;
    const total = subtotal + gst;

    return { subtotal, gst, total };
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(
        `${API}/customers`,
        getAuthConfig()
      );

      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      alert(error.response?.data?.message || "Unable to load customers");
    }
  };

  // Fetch all bills
  const fetchBills = async () => {
    try {
      const response = await axios.get(API, getAuthConfig());
      setBills(response.data);
    } catch (error) {
      console.error("Error fetching bills:", error);
      alert(error.response?.data?.message || "Unable to load bills");
    }
  };

  // Initial loading and automatic bill refresh
  useEffect(() => {
    fetchCustomers();
    fetchBills();

    const handleBillsUpdated = () => {
      fetchBills();
    };

    window.addEventListener("billsUpdated", handleBillsUpdated);

    return () => {
      window.removeEventListener("billsUpdated", handleBillsUpdated);
    };
  }, []);

  // Manual bill creation
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.customerId) {
      alert("Please select a customer");
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        API,
        {
          customerId: form.customerId,
          panelName: form.panelName,
          capacity: Number(form.capacity),
          price: Number(form.price),
        },
        getAuthConfig()
      );

      alert("Bill created successfully!");

      setForm({
        customerId: "",
        panelName: "",
        capacity: "",
        price: "",
      });

      fetchBills();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create bill");
    } finally {
      setLoading(false);
    }
  };

  // Change payment status
  const changeStatus = async (id, status) => {
    try {
      await axios.put(
        `${API}/${id}/status`,
        { status },
        getAuthConfig()
      );

      await fetchBills();

      if (selectedBill?._id === id) {
        setSelectedBill((previous) =>
          previous ? { ...previous, status } : null
        );
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  // Delete bill
  const deleteBill = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`, getAuthConfig());

      alert("Bill deleted successfully");

      if (selectedBill?._id === id) {
        setSelectedBill(null);
      }

      fetchBills();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete bill");
    }
  };

  // Refresh everything
  const refreshAll = () => {
    fetchCustomers();
    fetchBills();
  };

  // Print bill or save as PDF
  const printBill = () => {
    window.print();
  };

  return (
    <div className="billing-page">
      <style>{`
        .invoice-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          z-index: 9999;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          overflow-y: auto;
          padding: 25px 12px;
        }

        .invoice-content {
          background: white;
          color: #222;
          width: 100%;
          max-width: 800px;
          padding: 35px;
          border-radius: 10px;
          margin: auto;
        }

        .invoice-top {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          border-bottom: 3px solid #15803d;
          padding-bottom: 20px;
        }

        .invoice-title {
          color: #15803d;
          font-size: 28px;
          margin: 0 0 5px;
        }

        .invoice-section {
          margin-top: 25px;
        }

        .invoice-section h3 {
          color: #15803d;
          border-bottom: 1px solid #ddd;
          padding-bottom: 8px;
        }

        .invoice-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .invoice-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }

        .invoice-table th,
        .invoice-table td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }

        .invoice-table th {
          background: #f0fdf4;
        }

        .invoice-total {
          margin: 20px 0 0 auto;
          max-width: 330px;
        }

        .invoice-total div {
          display: flex;
          justify-content: space-between;
          padding: 7px 0;
        }

        .invoice-grand-total {
          border-top: 2px solid #15803d;
          font-size: 20px;
          font-weight: bold;
          color: #15803d;
          margin-top: 8px;
          padding-top: 12px !important;
        }

        .invoice-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-bottom: 20px;
        }

        .invoice-action-btn {
          padding: 10px 16px;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .invoice-print-btn {
          background: #15803d;
          color: white;
        }

        .invoice-close-btn {
          background: #555;
          color: white;
        }

        .view-bill-btn {
          background: #2563eb;
          color: white;
          border: none;
          padding: 7px 10px;
          border-radius: 5px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .invoice-modal,
          .invoice-modal * {
            visibility: visible !important;
          }

          .invoice-modal {
            position: absolute !important;
            inset: 0 !important;
            display: block !important;
            overflow: visible !important;
            padding: 0 !important;
            background: white !important;
          }

          .invoice-content {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 10px !important;
            border-radius: 0 !important;
          }

          .invoice-actions {
            display: none !important;
          }
        }

        @media (max-width: 600px) {
          .invoice-content {
            padding: 18px;
          }

          .invoice-info {
            grid-template-columns: 1fr;
          }

          .invoice-table th,
          .invoice-table td {
            padding: 7px;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="billing-header">
        <div>
          <h1>Billing Management</h1>
          <p>Create and manage solar customer bills</p>
        </div>

        <button className="refresh-btn" onClick={refreshAll}>
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* CREATE BILL FORM */}
      <div className="billing-form-card">
        <h2>
          <Plus size={20} />
          Create New Bill
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="billing-input-grid">
            <div>
              <label>Customer Name</label>
              <select
                value={form.customerId}
                onChange={(e) =>
                  setForm({ ...form, customerId: e.target.value })
                }
                required
              >
                <option value="">Select Customer</option>
                {customers.map((customer) => (
                  <option key={customer._id} value={customer._id}>
                    {customer.name} ({customer.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Solar Panel Name</label>
              <input
                type="text"
                placeholder="Enter panel name"
                value={form.panelName}
                onChange={(e) =>
                  setForm({ ...form, panelName: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label>Capacity (kW)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                placeholder="Enter capacity"
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label>Basic Price (₹, before GST)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter price"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="create-bill-btn"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Bill"}
          </button>
        </form>
      </div>

      {/* ALL BILLS TABLE */}
      <div className="billing-table-card">
        <h2>All Bills ({bills.length})</h2>

        <div className="billing-table-wrapper">
          <table className="billing-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Panel</th>
                <th>Capacity</th>
                <th>Total (Including GST)</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {bills.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-bills">
                    No bills available
                  </td>
                </tr>
              ) : (
                bills.map((bill) => {
                  const amounts = getBillAmounts(bill);

                  return (
                    <tr key={bill._id}>
                      <td>{bill.billNumber}</td>
                      <td>{bill.customerName}</td>
                      <td>{bill.customerEmail}</td>
                      <td>{bill.panelName}</td>
                      <td>{bill.capacity} kW</td>

                      <td>₹{formatAmount(amounts.total)}</td>

                      <td>
                        <select
                          className={`bill-status ${
                            bill.status === "Paid"
                              ? "status-paid"
                              : "status-pending"
                          }`}
                          value={bill.status}
                          onChange={(e) =>
                            changeStatus(bill._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                        </select>
                      </td>

                      <td>
                        {bill.billDate
                          ? new Date(bill.billDate).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>

                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            className="view-bill-btn"
                            onClick={() => setSelectedBill(bill)}
                            title="View full bill"
                          >
                            <Eye size={17} />
                            View
                          </button>

                          <button
                            className="delete-bill-btn"
                            onClick={() => deleteBill(bill._id)}
                            title="Delete bill"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL BILL INVOICE */}
      {selectedBill && (
        <div className="invoice-modal">
          <div className="invoice-content">
            <div className="invoice-actions">
              <button
                className="invoice-action-btn invoice-print-btn"
                onClick={printBill}
              >
                <Printer size={17} />
                Print / Save PDF
              </button>

              <button
                className="invoice-action-btn invoice-close-btn"
                onClick={() => setSelectedBill(null)}
              >
                <X size={17} />
                Close
              </button>
            </div>

            <div id="invoice-print-area">
              <div className="invoice-top">
                <div>
                  <h1 className="invoice-title">SOLAR INVOICE</h1>
                  <p>Solar Panel Management System</p>
                  <p>Solar Panel Sales & Services</p>
                </div>

                <div style={{ textAlign: "right" }}>
                  <h2 style={{ margin: 0 }}>TAX INVOICE</h2>
                  <p>
                    <strong>Bill Number:</strong>{" "}
                    {selectedBill.billNumber}
                  </p>
                  <p>
                    <strong>Bill Date:</strong>{" "}
                    {selectedBill.billDate
                      ? new Date(selectedBill.billDate).toLocaleDateString(
                          "en-IN"
                        )
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="invoice-section">
                <h3>Customer Details</h3>

                <div className="invoice-info">
                  <p>
                    <strong>Customer Name:</strong>
                    <br />
                    {selectedBill.customerName}
                  </p>

                  <p>
                    <strong>Customer Email:</strong>
                    <br />
                    {selectedBill.customerEmail}
                  </p>
                </div>
              </div>

              <div className="invoice-section">
                <h3>Solar Panel Details</h3>

                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Capacity</th>
                      <th>Basic Price</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>{selectedBill.panelName}</td>
                      <td>{selectedBill.capacity} kW</td>
                      <td>₹{formatAmount(getBillAmounts(selectedBill).subtotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="invoice-total">
                <div>
                  <span>Subtotal:</span>
                  <strong>
                    ₹{formatAmount(getBillAmounts(selectedBill).subtotal)}
                  </strong>
                </div>

                <div>
                  <span>GST (12%):</span>
                  <strong>
                    ₹{formatAmount(getBillAmounts(selectedBill).gst)}
                  </strong>
                </div>

                <div className="invoice-grand-total">
                  <span>Grand Total:</span>
                  <span>
                    ₹{formatAmount(getBillAmounts(selectedBill).total)}
                  </span>
                </div>
              </div>

              <div className="invoice-section">
                <h3>Payment Details</h3>

                <p>
                  <strong>Payment Status:</strong>{" "}
                  <span
                    style={{
                      color:
                        selectedBill.status === "Paid" ? "green" : "#d97706",
                      fontWeight: "bold",
                    }}
                  >
                    {selectedBill.status}
                  </span>
                </p>
              </div>

              <div
                style={{
                  marginTop: "50px",
                  borderTop: "1px solid #ddd",
                  paddingTop: "15px",
                  textAlign: "center",
                }}
              >
                <strong>Thank you for choosing our solar services!</strong>
                <p style={{ color: "#666", fontSize: "13px" }}>
                  This is a computer-generated invoice.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BillingManagement;
