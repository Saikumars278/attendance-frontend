import React from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  Menu, X, LayoutDashboard, Clock, History, FileText,
  LogOut, User, Bell, Trash2, ShieldCheck
} from "lucide-react";
import logo from "./Images/logo.png";
import { apiRequest } from "../utils/api";

const emerald = "#34d399";
const dark = "rgba(15, 23, 42, 0.92)"; // slate-900 based

const Navbar = ({ links = [] }) => {
  const [isNavOpen, setIsNavOpen] = React.useState(false);
  const [userName, setUserName] = React.useState("Employee");
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = React.useState([]);
  const [deletingIds, setDeletingIds] = React.useState([]);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [showDropdown, setShowDropdown] = React.useState(false);

  const deletingIdsRef = React.useRef([]);
  React.useEffect(() => {
    deletingIdsRef.current = deletingIds;
  }, [deletingIds]);

  React.useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        setUserName(parsedUser.name || parsedUser.first_name || "Employee");
      } catch (e) {
        console.error("Error parsing user data", e);
      }
    }

    const fetchNotifications = async () => {
      try {
        const data = await apiRequest("/api/notifications/");
        setNotifications(data.filter(n => !deletingIdsRef.current.includes(n.id)));
      } catch (error) {
        if (error.message !== "Session expired") console.error("Error fetching notifications", error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const removeNotification = async (id) => {
    const originalNotifications = [...notifications];
    setDeletingIds(prev => [...prev, id]);
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await apiRequest(`/api/notifications/${id}/delete/`, { method: "DELETE" });
      setTimeout(() => setDeletingIds(prev => prev.filter(dId => dId !== id)), 5000);
    } catch (error) {
      setNotifications(originalNotifications);
      setDeletingIds(prev => prev.filter(dId => dId !== id));
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const logout = async () => {
    setLoggingOut(true);
    try {
      await apiRequest("/api/accounts/logout/", { method: "POST" });
    } catch (error) {
      if (error.message !== "Session expired") console.error("Logout error", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setLoggingOut(false);
      navigate("/", { replace: true });
    }
  };

  React.useEffect(() => {
    const handleResize = () => { if (window.innerWidth >= 992) setIsNavOpen(false); };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close dropdown on outside click
  React.useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest(".notif-dropdown-wrapper")) setShowDropdown(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getNavIcon = (path) => {
    if (path === "/dashboard") return LayoutDashboard;
    if (path === "/attendance") return Clock;
    if (path === "/attendance-history") return History;
    if (path === "/half-day-permission") return FileText;
    if (path === "/request-leave") return ShieldCheck;
    return LayoutDashboard;
  };

  return (
    <>
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 900,
          width: "100%",
          background: dark,
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(52,211,153,0.2)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.6)",
        }}
      >
        <div
          className="d-flex justify-content-between align-items-center px-3 px-md-4"
          style={{ height: "64px" }}
        >
          {/* ── Left: Logo + Nav links grouped together ── */}
          <div className="d-flex align-items-center gap-4" style={{ minWidth: 0 }}>
            <Link to="/dashboard" className="d-flex align-items-center gap-2 text-decoration-none" style={{ flexShrink: 0 }}>
              <img
                src={logo}
                alt="Logo"
                style={{
                  height: "40px",
                  width: "40px",
                  objectFit: "contain",
                  borderRadius: "10px",
                  filter: "drop-shadow(0 0 6px rgba(52,211,153,0.5))",
                  border: "1px solid rgba(52,211,153,0.25)",
                  padding: "2px",
                  background: "rgba(52,211,153,0.05)"
                }}
              />
              <span
                className="fw-bold d-none d-sm-inline"
                style={{
                  color: emerald,
                  fontSize: "1.1rem",
                  letterSpacing: "0.5px",
                  textShadow: "0 0 12px rgba(52,211,153,0.3)"
                }}
              >
                AttendPro
              </span>
            </Link>

            {/* Desktop nav links, right next to the logo */}
            <div className="d-none d-lg-flex align-items-center gap-1">
              {links.map((link, idx) => {
                const isActive = location.pathname === link.path;
                const Icon = getNavIcon(link.path);
                return (
                  <Link
                    key={idx}
                    to={link.path}
                    className="d-flex align-items-center gap-2 text-decoration-none px-3 py-2 rounded-3"
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      color: isActive ? "#fff" : "#cbd5e1",
                      background: isActive
                        ? "linear-gradient(135deg, rgba(52,211,153,0.25), rgba(5,150,105,0.35))"
                        : "transparent",
                      border: isActive
                        ? "1px solid rgba(52,211,153,0.4)"
                        : "1px solid transparent",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                  >
                    <Icon size={16} color={isActive ? emerald : "#94a3b8"} />
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* ── Desktop: right side actions ── */}
          <div className="d-none d-lg-flex align-items-center gap-3">
            {/* User name */}
            <div className="d-flex align-items-center gap-2 px-3 py-1 rounded-3" style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}>
              <User size={16} color={emerald} />
              <span className="fw-semibold small" style={{ color: "#e2e8f0" }}>{userName}</span>
            </div>

            {/* Notification bell with dropdown */}
            <div className="position-relative notif-dropdown-wrapper">
              <button
                className="btn p-0 position-relative border-0"
                style={{ background: "transparent", lineHeight: 0 }}
                onClick={() => setShowDropdown(v => !v)}
                aria-label="Notifications"
              >
                <Bell size={22} color={emerald} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute rounded-pill bg-danger d-flex align-items-center justify-content-center"
                    style={{ top: "-5px", right: "-6px", minWidth: "18px", height: "18px", fontSize: "0.6rem", fontWeight: 700, color: "#fff", border: "1.5px solid #0f172a", padding: "0 3px" }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showDropdown && (
                <div
                  className="position-absolute end-0 mt-2 rounded-4 overflow-hidden"
                  style={{
                    top: "100%",
                    width: "320px",
                    background: "linear-gradient(135deg, rgba(30,41,59,0.98) 0%, rgba(15,23,42,0.99) 100%)",
                    border: "1px solid rgba(52,211,153,0.2)",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.7)",
                    zIndex: 999,
                  }}
                >
                  <div className="px-3 py-2 d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid rgba(52,211,153,0.15)" }}>
                    <span className="fw-bold small text-uppercase" style={{ color: emerald, letterSpacing: "1px", fontSize: "0.7rem" }}>Notifications</span>
                    <Link to="/notifications" className="small text-decoration-none fw-bold" style={{ color: "#94a3b8" }} onClick={() => setShowDropdown(false)}>View all</Link>
                  </div>
                  <div style={{ maxHeight: "280px", overflowY: "auto" }}>
                    {notifications.length > 0 ? (
                      notifications.slice(0, 4).map(n => (
                        <div key={n.id} className="d-flex justify-content-between align-items-start gap-2 px-3 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <div className="flex-grow-1 min-w-0">
                            <p className="mb-0 small fw-bold text-white text-truncate">{n.title}</p>
                            <p className="mb-0 small text-truncate" style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{n.message}</p>
                          </div>
                          <button className="btn p-1 text-danger border-0" style={{ background: "transparent", flexShrink: 0 }} onPointerDown={(e) => { e.stopPropagation(); removeNotification(n.id); }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4" style={{ color: "#94a3b8" }}>
                        <Bell size={24} className="mb-2 opacity-25" color="#94a3b8" />
                        <p className="small mb-0">No notifications</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout */}
            <button
              className="btn btn-sm d-flex align-items-center gap-2"
              style={{
                borderRadius: "10px",
                border: "1px solid rgba(220,53,69,0.4)",
                background: "rgba(220,53,69,0.1)",
                color: "#f87171",
                fontWeight: 600,
                fontSize: "0.85rem",
                padding: "6px 14px",
              }}
              onClick={logout}
              disabled={loggingOut}
            >
              {loggingOut
                ? <span className="spinner-border spinner-border-sm" />
                : <LogOut size={15} />
              }
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>

          {/* ── Mobile: right icons ── */}
          <div className="d-flex d-lg-none align-items-center gap-3">
            <Link to="/notifications" className="position-relative text-decoration-none">
              <Bell size={24} color={emerald} />
              {unreadCount > 0 && (
                <span
                  className="position-absolute rounded-pill bg-danger"
                  style={{ top: "-4px", right: "-6px", minWidth: "16px", height: "16px", fontSize: "0.6rem", fontWeight: 700, color: "#fff", border: "1.5px solid #0f172a", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 2px" }}
                >
                  {unreadCount}
                </span>
              )}
            </Link>
            <button className="btn p-0 border-0" onClick={() => setIsNavOpen(true)}>
              <Menu size={28} color={emerald} />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Drawer Overlay ── */}
      {isNavOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ zIndex: 1040, backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
          onClick={() => setIsNavOpen(false)}
        />
      )}

      {/* ── Mobile Drawer ── */}
      <div
        className="position-fixed top-0 end-0 h-100 d-flex flex-column p-4"
        style={{
          background: "linear-gradient(160deg, rgba(15,23,42,0.98) 0%, rgba(30,41,59,0.99) 100%)",
          backdropFilter: "blur(24px)",
          width: "78%",
          maxWidth: "320px",
          zIndex: 1050,
          transform: isNavOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.38s cubic-bezier(0.4, 0, 0.2, 1)",
          borderLeft: "1px solid rgba(52,211,153,0.2)",
          boxShadow: isNavOpen ? "-12px 0 40px rgba(0,0,0,0.8)" : "none",
          overflowY: "auto",
        }}
      >
        {/* Close + branding */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <span className="fw-bold" style={{ color: emerald, fontSize: "1.1rem", letterSpacing: "0.5px" }}>Menu</span>
          <button className="btn p-0 border-0" onClick={() => setIsNavOpen(false)}>
            <X size={26} color="#f87171" />
          </button>
        </div>

        {/* User card */}
        <div className="mb-4 p-3 rounded-4 d-flex align-items-center gap-3" style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.18)" }}>
          <div className="p-2 rounded-circle" style={{ background: "rgba(52,211,153,0.15)" }}>
            <User size={28} color={emerald} />
          </div>
          <div>
            <p className="mb-0 small" style={{ color: "#94a3b8" }}>Signed in as</p>
            <p className="mb-0 fw-bold text-white" style={{ fontSize: "0.95rem" }}>{userName}</p>
          </div>
        </div>

        {/* Nav links */}
        <div className="d-flex flex-column gap-2 mb-4">
          {links.map((link, idx) => {
            const isActive = location.pathname === link.path;
            const Icon = getNavIcon(link.path);
            return (
              <Link
                key={idx}
                to={link.path}
                className="d-flex align-items-center gap-3 text-decoration-none px-3 py-3 rounded-3"
                style={{
                  background: isActive ? "linear-gradient(135deg, rgba(52,211,153,0.25), rgba(5,150,105,0.35))" : "rgba(255,255,255,0.03)",
                  border: isActive ? "1px solid rgba(52,211,153,0.4)" : "1px solid rgba(255,255,255,0.05)",
                  color: isActive ? "#fff" : "#cbd5e1",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  transition: "all 0.2s ease",
                }}
                onClick={() => setIsNavOpen(false)}
              >
                <Icon size={20} color={isActive ? emerald : "#94a3b8"} />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Mobile notifications */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="fw-bold mb-0 small text-uppercase" style={{ color: "#94a3b8", letterSpacing: "1px", fontSize: "0.7rem" }}>Notifications</h6>
            {notifications.length > 0 && (
              <Link to="/notifications" className="small text-decoration-none fw-bold" style={{ color: emerald }} onClick={() => setIsNavOpen(false)}>View All</Link>
            )}
          </div>
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {notifications.length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {notifications.slice(0, 3).map(n => (
                  <div key={n.id} className="d-flex justify-content-between align-items-start gap-2 p-2 rounded-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.12)" }}>
                    <div className="flex-grow-1 min-w-0">
                      <p className="mb-0 small fw-bold text-white text-truncate">{n.title}</p>
                      <p className="mb-0 small text-truncate" style={{ color: "#94a3b8", fontSize: "0.75rem" }}>{n.message}</p>
                    </div>
                    <button className="btn p-1 text-danger border-0" style={{ background: "transparent" }} onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); removeNotification(n.id); }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-3 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)" }}>
                <p className="mb-0 small" style={{ color: "rgba(255,255,255,0.3)" }}>No notifications</p>
              </div>
            )}
          </div>
        </div>

        {/* Logout */}
        <button
          className="btn d-flex align-items-center justify-content-center gap-2 w-100 py-3 mt-auto"
          style={{ borderRadius: "12px", fontWeight: 700, background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.35)", color: "#f87171" }}
          onClick={logout}
          disabled={loggingOut}
        >
          {loggingOut ? <span className="spinner-border spinner-border-sm" /> : <LogOut size={20} />}
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );
};

export default Navbar;