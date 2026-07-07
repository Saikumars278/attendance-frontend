import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { Clock, Edit3, Send, BarChart2, FileText, Bell, ClipboardCheck, Megaphone, Users } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserName(user.name || "Employee");
    setIsAdmin(!!user.is_admin);
  }, []);

  const menuItems = [
    { title: "Attendance", sub: "Log your daily shift", icon: Clock, color: "#34d399", path: "/attendance" },
    { title: "Permission", sub: "Short absences", icon: Edit3, color: "#34d399", path: "/half-day-permission" },
    { title: "Request Leave", sub: "Submit application", icon: Send, color: "#34d399", path: "/request-leave" },
    { title: "Attendance Log", sub: "View past records", icon: BarChart2, color: "#34d399", path: "/attendance-history" },
    { title: "Leave History", sub: "Track applications", icon: FileText, color: "#34d399", path: "/leave-history" },
    { title: "Notifications", sub: "Stay updated", icon: Bell, color: "#34d399", path: "/notifications" },
  ];

  const adminItems = [
    { title: "Approve Leaves", sub: "Manage requests", icon: ClipboardCheck, color: "#10b981", path: "/leave-approval" },
    { title: "Send Alerts", sub: "Broadcast notices", icon: Megaphone, color: "#10b981", path: "/admin-notifications" },
    { title: "Employee Mgmt", sub: "Directory & access", icon: Users, color: "#10b981", url: "https://smart-attendance-backend-gnyq.onrender.com/employeemanagement/" },
  ];

  const emerald = "#34d399";

  return (
    <div
      className="d-flex flex-column min-vh-100 position-relative overflow-hidden"
      style={{
        backgroundColor: "#1e293b", // slate gray (slate-800)
        fontFamily: "'Inter', sans-serif"
      }}
    >
      <div className="position-relative" style={{ zIndex: 2 }}>
        <Navbar links={[]} />

        <div className="container py-4 py-md-5 px-3 px-md-4 flex-grow-1">

          {/* WELCOME SECTION */}
          <div className="mb-4 mb-md-5 text-center text-md-start">
            <div className="mt-1 mt-md-3">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 28, height: 2, background: `linear-gradient(90deg, #047857, #6ee7b7)`, borderRadius: 2 }} />
                <span style={{ fontSize: "0.65rem", fontWeight: 700, color: emerald, textTransform: "uppercase", letterSpacing: "1.5px" }}>
                  Enterprise Portal
                </span>
              </div>
              <h1 className="fw-bold mb-1 lh-sm text-white" style={{ fontSize: "clamp(1.5rem, 9vw, 3.2rem)", letterSpacing: "-0.8px" }}>
                Welcome back, <br className="d-block d-sm-none" />
                <span style={{ color: emerald }}>{userName}</span>
              </h1>
              <p style={{ color: "#94a3b8", fontSize: "clamp(0.9rem, 4vw, 1.15rem)" }}>Your secure workspace is ready.</p>
            </div>
          </div>

          {/* MENU GRID */}
          <h6 className="fw-bold mb-3 small text-uppercase" style={{ color: "#64748b", fontSize: "0.65rem", letterSpacing: "2px" }}>Employee Services</h6>
          <div className="row row-cols-2 row-cols-md-3 g-2 g-md-3 g-lg-4 mb-5">
            {menuItems.map((item, idx) => (
              <div key={idx} className="col">
                <div
                  className="card h-100 border-0 glass-card transition-all"
                  onClick={() => navigate(item.path)}
                >
                  <div className="card-body p-2 py-3 p-md-4 d-flex flex-column align-items-center text-center position-relative overflow-hidden">
                    {/* Decorative corner */}
                    <div style={{ position: "absolute", top: 0, left: 0, width: 50, height: 50, background: "linear-gradient(135deg, rgba(52,211,153,0.1), transparent)", borderBottomRightRadius: "100%" }} />

                    <div className="icon-box mb-2 mb-md-3 shadow-sm" style={{ color: item.color, backgroundColor: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}>
                      <item.icon size={window.innerWidth < 576 ? 20 : 26} />
                    </div>
                    <h6 className="fw-bold mb-1 text-white text-wrap" style={{ fontSize: "clamp(0.75rem, 3vw, 1.05rem)", lineHeight: 1.2 }}>{item.title}</h6>
                    <p className="mb-0 d-none d-md-block" style={{ color: "#64748b", fontSize: "0.65rem" }}>{item.sub}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ADMIN SECTION */}
          {isAdmin && (
            <div className="mt-4 mt-md-5">
              <h6 className="fw-bold mb-3 small text-uppercase" style={{ color: "#64748b", fontSize: "0.65rem", letterSpacing: "2px" }}>Administrative Panel</h6>
              <div className="row row-cols-2 row-cols-md-3 g-2 g-md-3 g-lg-4">
                {adminItems.map((item, idx) => (
                  <div key={idx} className="col">
                    <div
                      className="card h-100 border-0 glass-card transition-all admin-card"
                      onClick={() => item.url ? window.open(item.url, "_blank") : navigate(item.path)}
                    >
                      <div className="card-body p-2 py-3 p-md-4 d-flex flex-column align-items-center text-center position-relative overflow-hidden">
                        <div style={{ position: "absolute", bottom: 0, right: 0, width: 50, height: 50, background: "linear-gradient(315deg, rgba(16,185,129,0.1), transparent)", borderTopLeftRadius: "100%" }} />
                        <div className="icon-box mb-2 mb-md-3 shadow-sm" style={{ color: item.color, backgroundColor: "rgba(16,185,129,0.06)", border: "1px dashed rgba(16,185,129,0.25)" }}>
                          <item.icon size={window.innerWidth < 576 ? 20 : 26} />
                        </div>
                        <h6 className="fw-bold mb-1 text-white text-wrap" style={{ fontSize: "clamp(0.75rem, 3vw, 1.05rem)", lineHeight: 1.2 }}>{item.title}</h6>
                        <p className="mb-0 d-none d-md-block" style={{ color: "#64748b", fontSize: "0.65rem" }}>{item.sub}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .glass-card {
          background: linear-gradient(135deg, rgba(51,65,85,0.8) 0%, rgba(30,41,59,0.9) 100%) !important;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(52,211,153,0.18) !important;
          border-radius: 24px !important;
          cursor: pointer;
          box-shadow: 0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,211,153,0.08) inset !important;
        }
        .glass-card:hover {
          transform: translateY(-5px);
          background: linear-gradient(135deg, rgba(71,85,105,0.9) 0%, rgba(51,65,85,0.95) 100%) !important;
          border-color: rgba(52,211,153,0.4) !important;
          box-shadow: 0 15px 45px rgba(0,0,0,0.7), 0 0 20px rgba(52,211,153,0.15) !important;
        }
        .icon-box {
          width: clamp(40px, 12vw, 54px);
          height: clamp(40px, 12vw, 54px);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          transition: all 0.3s ease;
        }
        .glass-card:hover .icon-box {
          transform: scale(1.1) rotate(5deg);
          background-color: rgba(52,211,153,0.15) !important;
          border-color: rgba(52,211,153,0.4) !important;
        }
        .admin-card {
          border: 1px dashed rgba(16,185,129,0.3) !important;
        }
        .admin-card:hover {
          border: 1px solid rgba(16,185,129,0.6) !important;
          background: linear-gradient(135deg, rgba(71,85,105,0.8) 0%, rgba(30,41,59,0.9) 100%) !important;
        }
        .transition-all { transition: all 0.3s ease; }
      `}</style>
    </div>
  );
}