import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { apiRequest } from "../api";
import { AuthContext } from "../Context/AuthContext";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: currentUser, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  if (currentUser?.role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }
  if (currentUser?.role === "USER") {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiRequest("/api/users/login", {
        method: "POST",
        body: {
          email: email.trim(),
          password,
        },
      });

      const user = {
        ...response,
        role: response.role?.toUpperCase(),
        name: response.name || response.userName,
      };

      if (!user.role) {
        setError("User role was not returned by backend.");
        return;
      }

      dispatch({ type: "SAVE", payload: user });

      if (user.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else if (user.role === "USER") {
        navigate("/dashboard", { replace: true });
      } else {
        dispatch({ type: "LOGOUT" });
        setError("Invalid user role.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleLogin}>
        <div className="text-center">
          <Link to="/" className="auth-brand text-decoration-none">
            <i className="bi bi-mortarboard-fill"></i>
          </Link>
          <h2>Welcome Back</h2>
          <p className="subtitle">Sign in to continue to QuizMaster</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            <i className="bi bi-exclamation-circle me-2"></i>
            {error}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            className="form-control"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="login-password">Password</label>
          <div className="input-group">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <button
          type="submit"
          className="btn btn-primary w-100 py-2 fw-semibold"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="text-center mt-3 mb-2 small text-muted">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="fw-semibold text-decoration-none">
            Register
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

export default Login;
