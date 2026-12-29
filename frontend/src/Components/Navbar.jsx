import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

function Navbar() {
  const { data, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath = data?.role === "ADMIN" ? "/admin" : "/dashboard";

  function handleLogout() {
    dispatch({ type: "LOGOUT" });
    navigate("/", { replace: true });
  }

  return (
    <header className="app-navbar">
      <Link className="app-brand" to="/">
        <span className="app-brand-icon">
          <i className="bi bi-mortarboard-fill"></i>
        </span>
        <span>QuizMaster</span>
      </Link>

      <div className="nav-user-area">
        {data ? (
          <>
            {location.pathname === "/" && (
              <Link
                to={dashboardPath}
                className="btn btn-outline-primary btn-sm px-3"
              >
                <i className="bi bi-speedometer2 me-1"></i>
                Dashboard
              </Link>
            )}

            <div className="d-none d-sm-flex align-items-center gap-2">
              <span className="fw-semibold text-dark">
                {data.name || data.userName}
              </span>
              <span className="nav-role-badge">{data.role}</span>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm px-3"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="btn btn-outline-primary btn-sm px-3 fw-semibold"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="btn btn-primary btn-sm px-3 fw-semibold"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
