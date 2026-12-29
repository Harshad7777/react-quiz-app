import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiRequest } from "../api";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("USER");
  const [adminExists, setAdminExists] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    async function checkAdmin() {
      try {
        const res = await apiRequest("/api/users/admin-exists");
        if (!ignore) {
          setAdminExists(Boolean(res.adminExists));
        }
      } catch {
        // Default safely to USER-only registration if check fails
        if (!ignore) {
          setAdminExists(true);
        }
      }
    }
    checkAdmin();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/users/register", {
        method: "POST",
        body: {
          name: name.trim(),
          email: email.trim(),
          password,
          role: adminExists ? "USER" : role,
        },
      });

      setSuccess(
        data.message || "Registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleRegister}>
        <div className="text-center">
          <Link to="/" className="auth-brand text-decoration-none">
            <i className="bi bi-person-plus-fill"></i>
          </Link>
          <h2>Create Account</h2>
          <p className="subtitle">Join QuizMaster and start learning</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            <i className="bi bi-exclamation-circle me-2"></i>
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success py-2" role="alert">
            <i className="bi bi-check-circle me-2"></i>
            {success}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            type="text"
            className="form-control"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            className="form-control"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="reg-password">Password</label>
          <div className="input-group">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              className="form-control"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>
        </div>

        {!adminExists ? (
          <div className="mb-3">
            <label htmlFor="reg-role">Account Role</label>
            <select
              id="reg-role"
              className="form-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="USER">User (Learner)</option>
              <option value="ADMIN">Admin (First Admin Only)</option>
            </select>
          </div>
        ) : (
          <div className="small text-muted bg-light border rounded-3 px-3 py-2 mb-3">
            <i className="bi bi-info-circle me-1 text-primary"></i>
            New accounts are created as <strong>User</strong> (only one Admin
            account is allowed).
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 py-2 fw-semibold"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Register"}
        </button>

        <p className="text-center mt-3 mb-2 small text-muted">
          Already have an account?{" "}
          <Link to="/login" className="fw-semibold text-decoration-none">
            Login
          </Link>
        </p>

        <p className="text-center mb-0 small">
          <Link to="/" className="text-muted text-decoration-none">
            <i className="bi bi-arrow-left me-1"></i>
            Back to Home
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
