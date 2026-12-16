
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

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

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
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
        throw new Error(data.message || "Login failed");
      }

      // Save token and user details
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (error) {
      setError(error.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">Huespace.</Link>
          <div className="auth-image-text">
            <span>MAKE YOUR SPACE BEAUTIFUL</span>
            <h1>Every room has a story. Give yours a new colour.</h1>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="back-home">← Back to home</Link>

        <div className="auth-form">
          <span className="auth-tag">WELCOME BACK</span>
          <h2>Welcome <em>home.</em></h2>
          <p className="auth-subtitle">
            Sign in to continue creating your dream space.
          </p>

          <form onSubmit={handleSubmit}>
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
                placeholder="Enter your password"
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

            {error && (
              <p style={{ color: "red" }}>{error}</p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              <span> →</span>
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </p>
        </div>

        <p className="auth-footer">
          © 2026 Huespace. Design your space with confidence.
        </p>
      </div>
    </div>
  );
}

export default Login;
