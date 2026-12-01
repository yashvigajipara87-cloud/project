
import { useState } from "react";
import axios from "axios";
import "./Login.css";

const API = "https://solar-management-backend-b0k7.onrender.com/api/auth";

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isLogin) {
        const res = await axios.post(`${API}/login`, {
          email: form.email,
          password: form.password,
        });

        // Save session information
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));

        setMessage("Login successful!");

        // Navigate according to the user role
        if (res.data.user.role === "admin") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/customer";
        }
      } else {
        const res = await axios.post(`${API}/signup`, {
          name: form.name,
          email: form.email,
          password: form.password,
        });

        setMessage(res.data.message);
        setIsLogin(true);
        setForm({
          name: "",
          email: "",
          password: "",
        });
      }
    } catch (error) {
      if (error.response) {
        setMessage(
          error.response.data?.message ||
            `Authentication request failed (HTTP ${error.response.status}).`
        );
      } else if (error.request) {
        setMessage(
          `Cannot reach the authentication API at ${API}. Check that the Render backend is deployed and running.`
        );
      } else {
        setMessage(error.message || "Unable to submit. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Left side */}
        <div className="auth-visual">
          <div className="auth-visual-content">
            <div className="solar-logo">☀ SolarSmart</div>

            <h1>
              Power your future
              <br />
              with clean energy.
            </h1>

            <p>
              Manage solar solutions, customer records
              and energy services in one place.
            </p>

            <div className="solar-highlight">
              <span>☀</span>
              <div>
                <strong>Smart Solar Solutions</strong>
                <small>Simple. Clean. Sustainable.</small>
              </div>
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="auth-form-side">
          <div className="auth-form-container">

            <div className="auth-mobile-logo">
              ☀ SolarSmart
            </div>

            <div className="auth-heading">
              <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>
              <p>
                {isLogin
                  ? "Login to access your solar dashboard."
                  : "Create your account to get started."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              {!isLogin && (
                <div className="auth-input-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              )}

              <div className="auth-input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="auth-input-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  minLength="8"
                  required
                />
              </div>

              <button
                className="auth-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                  ? "Login"
                  : "Create Account"}
              </button>
            </form>

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <div className="auth-switch">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setMessage("");
                  setForm({
                    name: "",
                    email: "",
                    password: "",
                  });
                }}
              >
                {isLogin ? "Sign Up" : "Login"}
              </button>
            </div>

            <p className="auth-footer">
              SolarSmart Management System
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
