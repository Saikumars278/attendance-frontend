import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { History, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { API_BASE_URL } from "../config";

/* ── Pulse Skeleton ── */
const PulseBar = ({ width = "100%", height = "14px", radius = "8px", mb = "8px" }) => (
  <div style={{
    width, height, borderRadius: radius, marginBottom: mb,
    background: "linear-gradient(90deg, rgba(52,211,153,0.05) 25%, rgba(52,211,153,0.15) 50%, rgba(52,211,153,0.05) 75%)",
    backgroundSize: "200% 100%",
    animation: "pulseShimmer 1.5s infinite ease-in-out"
  }} />
);

const PulseTableRow = () => (
  <tr style={{ borderBottom: "1px solid rgba(52, 211, 153, 0.1)", background: "transparent" }}>
    {[30, 15, 15, 30, 15].map((w, i) => (
      <td key={i} style={{ padding: "18px 16px", background: "transparent", borderBottom: "none" }}>
        <PulseBar width={`${w}%`} height="14px" mb="0" radius="6px" />
      </td>
    ))}
  </tr>
);

const PulseMobileCard = () => (
  <div className="card border-0 mb-3 rounded-4 overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)", border: "1px solid rgba(52, 211, 153, 0.15)" }}>
    <div className="card-body p-3">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <PulseBar width="45%" height="16px" mb="0" />
        <PulseBar width="20%" height="26px" radius="20px" mb="0" />
      </div>
      <div className="d-flex flex-column mb-3 px-3 py-2 rounded-3 border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.05) !important" }}>
        <div className="d-flex justify-content-between py-2 border-bottom" style={{ borderColor: "rgba(255,255,255,0.05) !important" }}>
          <PulseBar width="30%" height="12px" mb="0" />
          <PulseBar width="25%" height="12px" mb="0" />
        </div>
        <div className="d-flex justify-content-between py-2">
          <PulseBar width="30%" height="12px" mb="0" />
          <PulseBar width="25%" height="12px" mb="0" />
        </div>
      </div>
      <PulseBar width="90%" height="14px" mb="0" />
    </div>
  </div>
);

const LeaveHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const dark = "#0f172a"; // slate-900
  const emerald = "#34d399";
  const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)";

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`${API_BASE_URL}/api/leave/history/`, {
          headers: { "Authorization": `Token ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setHistory(data.map(item => ({
            id: item.id,
            leaveType: item.leave_type,
            requestedType: item.requested_type,
            startDate: item.start_date,
            endDate: item.end_date,
            reason: item.reason,
            status: item.status,
          })));
        }
      } catch (error) {
        console.error("Error fetching leave history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Approved":
        return <span className="badge px-3 py-2 rounded-pill d-flex align-items-center gap-1 w-fit" style={{ background: "rgba(74,222,128,0.15)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.3)" }}><CheckCircle size={14} /> Approved</span>;
      case "Rejected":
        return <span className="badge px-3 py-2 rounded-pill d-flex align-items-center gap-1 w-fit" style={{ background: "rgba(248,113,113,0.15)", color: "#fca5a5", border: "1px solid rgba(248,113,113,0.3)" }}><XCircle size={14} /> Rejected</span>;
      default:
        return <span className="badge px-3 py-2 rounded-pill d-flex align-items-center gap-1 w-fit" style={{ background: "rgba(52,211,153,0.15)", color: emerald, border: `1px solid rgba(52,211,153,0.3)` }}><Clock size={14} /> Pending</span>;
    }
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

        <div className="container py-5">
          <div className="card border-0 overflow-hidden" style={{ 
            borderRadius: "24px", 
            background: darkGlass,
            border: "1px solid rgba(52,211,153,0.15) !important",
            backdropFilter: "blur(15px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,211,153,0.05) inset"
          }}>
            {/* Header */}
            <div className="card-header border-0 py-4 px-4 d-flex align-items-center justify-content-between" style={{ background: "transparent", borderBottom: "1px solid rgba(52,211,153,0.2) !important" }}>
              <div className="d-flex align-items-center gap-3">
                <div className="p-2 rounded-3" style={{ background: "rgba(52,211,153,0.1)", border: `1px solid rgba(52,211,153,0.3)` }}>
                  <History color={emerald} />
                </div>
                <div>
                  <h4 className="fw-bold mb-0 text-white">My Leave Requests</h4>
                  <p className="small mb-0 mt-1" style={{ color: "#94a3b8", letterSpacing: "0.5px" }}>Track and view your leave application status</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="card-body p-0">
              {loading ? (
                <>
                  {/* Desktop skeleton */}
                  <div className="table-responsive d-none d-md-block">
                    <table className="table align-middle mb-0" style={{ background: "transparent" }}>
                      <thead style={{ background: "rgba(52,211,153,0.05)" }}>
                        <tr>
                          {["Leave Type (Req / Final)", "Start Date", "End Date", "Reason", "Status"].map((h, i) => (
                            <th key={i} className={`text-uppercase ${i === 0 ? "ps-4" : i === 4 ? "pe-4" : ""}`} style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody style={{ background: "transparent" }}>
                        {Array.from({ length: 5 }).map((_, i) => <PulseTableRow key={i} />)}
                      </tbody>
                    </table>
                  </div>
                  {/* Mobile skeleton */}
                  <div className="p-3">
                    {Array.from({ length: 3 }).map((_, i) => <PulseMobileCard key={i} />)}
                  </div>
                </>
              ) : history.length === 0 ? (
                <div className="text-center py-5">
                  <History color={emerald} className="opacity-50 mb-3" size={60} />
                  <p className="fw-semibold mb-0" style={{ color: "#94a3b8" }}>You have no leave history yet.</p>
                </div>
              ) : (
                <>
                  {/* Desktop view */}
                  <div className="table-responsive d-none d-md-block">
                    <table className="table align-middle mb-0" style={{ color: "#f8fafc", background: "transparent", "--bs-table-bg": "transparent" }}>
                      <thead style={{ background: "rgba(52,211,153,0.08)" }}>
                        <tr>
                          <th className="ps-4 text-uppercase" style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>Leave Type (Req / Final)</th>
                          <th className="text-uppercase" style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>Start Date</th>
                          <th className="text-uppercase" style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>End Date</th>
                          <th className="text-uppercase" style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>Reason</th>
                          <th className="pe-4 text-uppercase" style={{ color: emerald, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(52,211,153,0.2)", background: "transparent" }}>Status</th>
                        </tr>
                      </thead>
                      <tbody style={{ background: "transparent" }}>
                        {history.map((item) => (
                          <tr key={item.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.2s" }}
                              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <td className="ps-4 fw-semibold text-white py-3 border-0">
                              {item.requestedType || item.leaveType}
                              {item.leaveType === "Loss of Pay" && item.requestedType !== "Loss of Pay" && (
                                <div className="small fw-bold" style={{ color: "#fca5a5" }}>(Loss of Pay)</div>
                              )}
                            </td>
                            <td className="py-3 border-0">
                              <div className="d-flex align-items-center gap-2" style={{ color: "#cbd5e1" }}>
                                <Calendar size={16} color={emerald} />
                                {item.startDate}
                              </div>
                            </td>
                            <td className="py-3 border-0">
                              <div className="d-flex align-items-center gap-2" style={{ color: "#cbd5e1" }}>
                                <Calendar size={16} color={emerald} />
                                {item.endDate}
                              </div>
                            </td>
                            <td className="py-3 border-0">
                              <small className="text-truncate d-block" style={{ maxWidth: "250px", color: "#94a3b8" }}>
                                {item.reason}
                              </small>
                            </td>
                            <td className="pe-4 py-3 border-0">{getStatusBadge(item.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile view */}
                  <div className="d-block d-md-none p-3">
                    {history.map((item) => (
                      <div key={item.id} className="card border-0 mb-3 rounded-4 overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08) !important" }}>
                        <div className="card-body p-3">
                          <div className="d-flex justify-content-between align-items-start mb-3 pb-2" style={{ borderBottom: "1px dashed rgba(255,255,255,0.1)" }}>
                            <div>
                              <h6 className="fw-bold text-white mb-1">
                                {item.requestedType || item.leaveType}
                                {item.leaveType === "Loss of Pay" && item.requestedType !== "Loss of Pay" && (
                                  <span className="small fw-bold ms-2" style={{ color: "#fca5a5" }}>(LOP)</span>
                                )}
                              </h6>
                            </div>
                            <div>{getStatusBadge(item.status)}</div>
                          </div>

                          <div className="d-flex flex-column mb-3 px-3 py-2 rounded-3" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.05)" }}>
                            <div className="d-flex justify-content-between align-items-center small pb-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                              <span className="d-flex align-items-center gap-1" style={{ color: "#94a3b8" }}><Calendar size={14} color={emerald} /> Start Date</span>
                              <span className="fw-bold text-white">{item.startDate}</span>
                            </div>
                            <div className="d-flex justify-content-between align-items-center small pt-2">
                              <span className="d-flex align-items-center gap-1" style={{ color: "#94a3b8" }}><Calendar size={14} color={emerald} /> End Date</span>
                              <span className="fw-bold text-white">{item.endDate}</span>
                            </div>
                          </div>

                          <div className="small">
                            <span className="fw-semibold d-block mb-1" style={{ color: "#94a3b8" }}>Reason</span>
                            <span className="px-2 py-2 rounded-3 d-inline-block w-100" style={{ wordBreak: "break-word", background: "rgba(255,255,255,0.05)", color: "#e2e8f0" }}>
                              {item.reason}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes pulseShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .w-fit { width: fit-content; }
      `}</style>
    </div>
  );
};

export default LeaveHistory;