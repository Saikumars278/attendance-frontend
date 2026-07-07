import React, { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import {
  Bell,
  CheckCircle,
  Info,
  AlertTriangle,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { API_BASE_URL } from "../config";

const dark = "#0f172a"; // slate-900
const emerald = "#34d399";
const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.85) 0%, rgba(15,23,42,0.92) 100%)";

const PulseBar = ({
  width = "100%",
  height = "14px",
  radius = "8px",
  mb = "8px",
}) => (
  <div
    style={{ 
      width, height, borderRadius: radius, marginBottom: mb,
      background: "linear-gradient(90deg, rgba(52,211,153,0.05) 25%, rgba(52,211,153,0.15) 50%, rgba(52,211,153,0.05) 75%)",
      backgroundSize: "200% 100%",
      animation: "pulse-shimmer 2s infinite"
    }}
  />
);

const PulseNotificationRow = () => (
  <div className="d-flex align-items-center gap-3 p-3 mb-2 rounded-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
    <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(52,211,153,0.1)", flexShrink: 0 }} />
    <div className="flex-grow-1">
      <PulseBar width="45%" height="15px" mb="10px" />
      <PulseBar width="80%" height="12px" mb="0" />
    </div>
    <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "rgba(255,255,255,0.05)" }} />
  </div>
);

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingIds, setDeletingIds] = useState([]);

  const deletingIdsRef = useRef([]);

  useEffect(() => {
    deletingIdsRef.current = deletingIds;
  }, [deletingIds]);

  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/`, {
        headers: { Authorization: `Token ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(
          data.filter((item) => !deletingIdsRef.current.includes(item.id))
        );
      } else {
        console.error("Failed to fetch notifications:", response.status);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/read/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ notification_id: id }),
      });

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, is_read: true } : item
          )
        );
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    for (const item of notifications.filter((notif) => !notif.is_read)) {
      await markAsRead(item.id);
    }
  };

  const removeNotification = async (id) => {
    const token = localStorage.getItem("token");
    const originalNotifications = [...notifications];

    setDeletingIds((prev) => [...prev, id]);
    setNotifications((prev) => prev.filter((item) => item.id !== id));

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${id}/delete/`,
        {
          method: "DELETE",
          headers: { Authorization: `Token ${token}` },
        }
      );

      if (!response.ok) {
        setNotifications(originalNotifications);
        setDeletingIds((prev) => prev.filter((deleteId) => deleteId !== id));
      } else {
        setTimeout(() => {
          setDeletingIds((prev) => prev.filter((deleteId) => deleteId !== id));
        }, 5000);
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
      setNotifications(originalNotifications);
      setDeletingIds((prev) => prev.filter((deleteId) => deleteId !== id));
    }
  };

  const getIcon = (type) => {
    if (type === "success") {
      return <CheckCircle color="#4ade80" size={24} />;
    }
    if (type === "warning") {
      return <AlertTriangle color="#facc15" size={24} />;
    }
    if (type === "danger") {
      return <AlertCircle color="#f87171" size={24} />;
    }
    return <Info color="#38bdf8" size={24} />;
  };

  const getIconBg = (type) => {
    if (type === "success") return "rgba(74,222,128,0.15)";
    if (type === "warning") return "rgba(250,204,21,0.15)";
    if (type === "danger") return "rgba(248,113,113,0.15)";
    return "rgba(56,189,248,0.15)";
  };

  return (
    <div
      className="d-flex flex-column min-vh-100 position-relative overflow-hidden"
      style={{
        margin: 0,
        fontFamily: "'Inter', sans-serif",
        backgroundColor: dark,
        color: "#f8fafc"
      }}
    >
      <div className="position-relative" style={{ zIndex: 2 }}>
        <Navbar links={[{ name: "Dashboard", path: "/dashboard" }]} />

        <div className="container py-4 py-md-5">
          <div className="mx-auto" style={{ maxWidth: "800px" }}>
            
            <div className="card border-0 overflow-hidden" style={{ 
              borderRadius: "24px", 
              background: darkGlass,
              border: "1px solid rgba(52,211,153,0.15) !important",
              backdropFilter: "blur(20px)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)"
            }}>
              
              <div className="card-header border-0 py-4 px-4" style={{ background: "transparent", borderBottom: "1px solid rgba(52,211,153,0.2) !important" }}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <div className="p-2 rounded-3" style={{ background: "rgba(52,211,153,0.1)", border: `1px solid rgba(52,211,153,0.3)` }}>
                      <Bell color={emerald} size={28} />
                    </div>
                    <div>
                      <span className="small d-block text-uppercase fw-bold" style={{ color: "#94a3b8", letterSpacing: "1px", fontSize: "0.7rem" }}>Employee Updates</span>
                      <h4 className="fw-bold mb-0 text-white">Notifications</h4>
                    </div>
                  </div>

                  {!loading && notifications.length > 0 && (
                    <button 
                      className="btn btn-sm rounded-pill px-3 fw-semibold transition-all" 
                      style={{ background: "rgba(52,211,153,0.1)", color: emerald, border: "1px solid rgba(52,211,153,0.3)" }}
                      onClick={markAllAsRead}
                      onMouseEnter={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.2)"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.1)"}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
              </div>

              <div className="card-body p-3 p-md-4">
                {loading ? (
                  <div className="d-flex flex-column gap-2">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <PulseNotificationRow key={index} />
                    ))}
                  </div>
                ) : notifications.length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className="d-flex align-items-start gap-3 p-3 rounded-4 transition-all"
                        style={{
                          background: !item.is_read ? "rgba(52,211,153,0.05)" : "rgba(255,255,255,0.02)",
                          border: `1px solid ${!item.is_read ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.05)"}`,
                          cursor: !item.is_read ? "pointer" : "default"
                        }}
                        onClick={() => !item.is_read && markAsRead(item.id)}
                      >
                        <div className="p-2 rounded-circle flex-shrink-0 mt-1" style={{ background: getIconBg(item.notification_type) }}>
                          {getIcon(item.notification_type)}
                        </div>

                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <h6 className={`mb-0 text-truncate ${!item.is_read ? "fw-bold text-white" : "fw-medium"}`} style={{ color: !item.is_read ? "#fff" : "#cbd5e1" }}>
                              {item.title}
                            </h6>
                            <small style={{ color: "#94a3b8", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                              {new Date(item.created_at).toLocaleDateString()}
                            </small>
                          </div>
                          <p className="mb-0 small" style={{ color: !item.is_read ? "#e2e8f0" : "#94a3b8", lineHeight: "1.4" }}>{item.message}</p>
                        </div>

                        <button
                          className="btn btn-sm flex-shrink-0 p-2 rounded-3 transition-all delete-btn"
                          style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "#94a3b8" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(item.id);
                          }}
                          aria-label="Delete notification"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <div className="mb-3 p-4 rounded-circle d-inline-flex" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <Bell size={48} color="#94a3b8" />
                    </div>
                    <h5 className="text-white">All caught up!</h5>
                    <p style={{ color: "#94a3b8" }}>You have no new notifications.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
      <style>{`
        @keyframes pulse-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .transition-all {
          transition: all 0.2s ease;
        }
        .delete-btn:hover {
          background: rgba(248,113,113,0.15) !important;
          color: #f87171 !important;
        }
      `}</style>
    </div>
  );
};

export default Notifications;