
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "./api";
import "./Auth.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage("Account created successfully! You can now sign in.");

      setFormData({
        name: "",
        email: "",
        password: "",
      });
    } catch (error) {
      setError(error.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image register-image">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">Huespace.</Link>
          <div className="auth-image-text">
            <span>YOUR HOME, YOUR VISION</span>
            <h1>Start with a shade. Create a space you love.</h1>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="back-home">← Back to home</Link>

        <div className="auth-form">
          <span className="auth-tag">JOIN HUESPACE</span>
          <h2>Create your <em>account.</em></h2>
          <p className="auth-subtitle">
            Begin your journey towards your dream interiors.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                minLength="6"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              <span> →</span>
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>

          {message && (
            <button
              type="button"
              className="auth-submit"
              onClick={() => navigate("/login")}
            >
              Go to Login →
            </button>
          )}
        </div>

        <p className="auth-footer">
          © 2026 Huespace. Design your space with confidence.
        </p>
      </div>
    </div>
  );
}

export default Register;
