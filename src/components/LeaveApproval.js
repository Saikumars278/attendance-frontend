import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { CheckCircle, XCircle, Search, Calendar, User, ClipboardList } from "lucide-react";
import { API_BASE_URL } from "../config";

const LeaveApproval = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("Pending");
  const [searchTerm, setSearchTerm] = useState("");

  const dark = "#0f0a00";
  const gold = "#fbbf24";
  const darkGlass = "linear-gradient(135deg, rgba(26,18,0,0.8) 0%, rgba(17,14,2,0.9) 100%)";

  const fetchRequests = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/leave/requests/?status=${filterStatus}`, {
        headers: { "Authorization": `Token ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Error fetching leave requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const handleAction = async (leaveId, status) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/leave/approve/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify({ leave_id: leaveId, status: status }),
      });
      if (response.ok) {
        fetchRequests();
      } else {
        alert("Failed to update status.");
      }
    } catch (error) {
      console.error("Error updating leave status:", error);
    }
  };

  const filteredRequests = requests.filter(req =>
    req.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div
      className="d-flex flex-column min-vh-100 position-relative overflow-hidden"
      style={{
        margin: 0,
        fontFamily: "'Inter', sans-serif",
        background: `radial-gradient(ellipse at 30% 20%, rgba(120,80,0,0.25) 0%, transparent 55%),
                     radial-gradient(ellipse at 75% 80%, rgba(100,60,0,0.2) 0%, transparent 50%),
                     ${dark}`,
        color: "#f8fafc"
      }}
    >
      {/* Decorative background grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(234,179,8,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(234,179,8,0.03) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      {/* Scanline effect */}
      <div className="scanline-anim" style={{
        position: "absolute", left: 0, width: "100%", height: 3,
        background: "linear-gradient(90deg, transparent, rgba(234,179,8,0.08), transparent)",
        pointerEvents: "none", zIndex: 1,
      }} />

      <div className="position-relative" style={{ zIndex: 2 }}>
        <Navbar links={[{ name: "Dashboard", path: "/dashboard" }]} />

        <div className="container py-5">
          <div className="card border-0 overflow-hidden" style={{ 
            borderRadius: "24px", 
            background: darkGlass,
            border: "1px solid rgba(251,191,36,0.15) !important",
            backdropFilter: "blur(15px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(251,191,36,0.05) inset"
          }}>
            <div className="card-header border-0 py-4 px-4" style={{ background: "transparent", borderBottom: "1px solid rgba(251,191,36,0.2) !important" }}>
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-2 rounded-3" style={{ background: "rgba(251,191,36,0.1)", border: `1px solid rgba(251,191,36,0.3)` }}>
                    <ClipboardList color={gold} size={24} />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-white">Leave Approvals</h5>
                    <p className="small mb-0 mt-1 d-none d-sm-block" style={{ color: "#a8a29e", letterSpacing: "0.5px" }}>Review and manage applications</p>
                  </div>
                </div>

                <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-md-auto">
                  <div className="input-group flex-nowrap rounded-3 overflow-hidden" style={{ minWidth: "200px", border: "1px solid rgba(251,191,36,0.2)" }}>
                    <span className="input-group-text border-0 ps-3 pe-2" style={{ background: "rgba(255,255,255,0.03)" }}><Search size={18} color={gold} /></span>
                    <input
                      type="text"
                      className="form-control border-0 small py-2"
                      style={{ background: "rgba(255,255,255,0.03)", color: "#fff" }}
                      placeholder="Search name/ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-select w-100 w-sm-auto rounded-3 py-2 fw-semibold small custom-select"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(251,191,36,0.2)", color: gold }}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="Pending" style={{ background: dark, color: "#fff" }}>Pending</option>
                    <option value="Approved" style={{ background: dark, color: "#fff" }}>Approved</option>
                    <option value="Rejected" style={{ background: dark, color: "#fff" }}>Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              {/* Desktop view */}
              <div className="table-responsive d-none d-md-block">
                <table className="table align-middle mb-0" style={{ color: "#f8fafc" }}>
                  <thead style={{ background: "rgba(251,191,36,0.08)" }}>
                    <tr>
                      <th className="ps-4 text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>Employee</th>
                      <th className="text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>Leave Type</th>
                      <th className="text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>Start Date</th>
                      <th className="text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>End Date</th>
                      <th className="text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>Reason</th>
                      <th className="pe-4 text-center text-uppercase" style={{ color: gold, fontSize: "0.8rem", letterSpacing: "1px", padding: "16px", borderBottom: "1px solid rgba(251,191,36,0.2)" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="6" className="text-center py-5" style={{ color: "#a8a29e" }}>Loading requests...</td></tr>
                    ) : filteredRequests.length > 0 ? (
                      filteredRequests.map((req) => (
                        <tr key={req.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.2s" }}
                            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                          <td className="ps-4 py-3 border-0">
                            <div className="d-flex align-items-center gap-2">
                              <div className="p-2 rounded-circle" style={{ background: "rgba(251,191,36,0.1)" }}><User size={16} color={gold} /></div>
                              <div>
                                <div className="fw-bold text-white">{req.employeeName}</div>
                                <div className="small" style={{ color: "#a8a29e" }}>{req.employeeId}</div>
                              </div>
                            </div>
                          </td>
                          <td className="fw-semibold text-white py-3 border-0">{req.leave_type}</td>
                          <td className="py-3 border-0" style={{ color: "#d6d3d1" }}><Calendar size={14} className="me-1" color={gold} /> {req.start_date}</td>
                          <td className="py-3 border-0" style={{ color: "#d6d3d1" }}><Calendar size={14} className="me-1" color={gold} /> {req.end_date}</td>
                          <td className="py-3 border-0">
                            <small className="text-truncate d-block" style={{ maxWidth: "200px", color: "#a8a29e" }}>
                              {req.reason}
                            </small>
                          </td>
                          <td className="pe-4 text-center py-3 border-0">
                            {req.status === "Pending" ? (
                              <div className="d-flex justify-content-center gap-2">
                                <button
                                  className="btn btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                                  style={{ background: "rgba(16,185,129,0.15)", color: "#4ade80", border: "1px solid rgba(16,185,129,0.3)" }}
                                  onClick={() => handleAction(req.id, "Approved")}
                                >
                                  <CheckCircle size={14} /> Approve
                                </button>
                                <button
                                  className="btn btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                                  style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.3)" }}
                                  onClick={() => handleAction(req.id, "Rejected")}
                                >
                                  <XCircle size={14} /> Reject
                                </button>
                              </div>
                            ) : (
                              <span className={`badge rounded-pill px-3 py-2`} style={{ 
                                background: req.status === "Approved" ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)",
                                color: req.status === "Approved" ? "#4ade80" : "#fca5a5",
                                border: `1px solid ${req.status === "Approved" ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}` 
                              }}>
                                {req.status}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="6" className="text-center py-5"><div className="opacity-50" style={{ color: "#a8a29e" }}>No {filterStatus.toLowerCase()} requests.</div></td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile View */}
              <div className="d-block d-md-none p-3">
                {loading ? (
                   <div className="text-center py-5" style={{ color: "#a8a29e" }}>Loading requests...</div>
                ) : filteredRequests.length > 0 ? (
                  filteredRequests.map((req) => (
                    <div key={req.id} className="card border-0 mb-3 rounded-4 overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div className="p-3 d-flex align-items-center gap-3" style={{ borderBottom: "1px dashed rgba(255,255,255,0.1)" }}>
                          <div className="p-2 rounded-circle" style={{ background: "rgba(251,191,36,0.1)" }}>
                            <User size={20} color={gold} />
                          </div>
                          <div className="min-w-0 flex-grow-1">
                            <h6 className="fw-bold mb-0 text-white text-truncate">{req.employeeName}</h6>
                            <div className="small" style={{ fontSize: "0.7rem", color: "#a8a29e" }}>agnum: <span style={{ color: gold }}>{req.employeeId}</span></div>
                          </div>
                          {req.status !== "Pending" && (
                             <span className={`badge rounded-pill px-3 py-2`} style={{ 
                               fontSize: "10px",
                               background: req.status === "Approved" ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)",
                               color: req.status === "Approved" ? "#4ade80" : "#fca5a5",
                               border: `1px solid ${req.status === "Approved" ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}` 
                             }}>
                                {req.status}
                             </span>
                          )}
                      </div>

                      <div className="card-body p-3">
                         <div className="d-flex justify-content-between align-items-center mb-3">
                           <span className="badge px-3 py-2 rounded-3 fw-bold small" style={{ background: "rgba(255,255,255,0.05)", color: "#fff", border: "1px solid rgba(255,255,255,0.1)" }}>{req.leave_type}</span>
                         </div>

                         <div className="d-flex flex-column gap-2 mb-3 p-2 rounded-3" style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.05)" }}>
                           <div className="d-flex justify-content-between align-items-center small">
                             <span style={{ color: "#a8a29e" }}><Calendar size={14} className="me-1" color={gold} /> Start Date</span>
                             <span className="fw-bold text-white">{req.start_date}</span>
                           </div>
                           <div className="d-flex justify-content-between align-items-center small mt-1 pt-1" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                             <span style={{ color: "#a8a29e" }}><Calendar size={14} className="me-1" color={gold} /> End Date</span>
                             <span className="fw-bold text-white">{req.end_date}</span>
                           </div>
                         </div>

                         <div className="mb-3">
                           <p className="small fw-bold text-uppercase mb-1" style={{ letterSpacing: "0.5px", fontSize: "0.65rem", color: "#a8a29e" }}>Application Reason</p>
                           <p className="p-2 rounded-3 small mb-0" style={{ maxHeight: "80px", overflowY: "auto", wordBreak: "break-word", background: "rgba(255,255,255,0.05)", color: "#e7e5e4", border: "1px solid rgba(255,255,255,0.05)" }}>
                             {req.reason}
                           </p>
                         </div>

                         {req.status === "Pending" && (
                           <div className="d-flex gap-2 pt-2">
                             <button className="btn flex-grow-1 py-3 fw-bold rounded-4 d-flex align-items-center justify-content-center gap-2" 
                               style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.3))", color: "#4ade80", border: "1px solid rgba(16,185,129,0.5)" }}
                               onClick={() => handleAction(req.id, "Approved")}>
                               <CheckCircle size={18} /> Approve
                             </button>
                             <button className="btn flex-grow-1 py-3 fw-bold rounded-4 d-flex align-items-center justify-content-center gap-2" 
                               style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.2), rgba(220,38,38,0.3))", color: "#f87171", border: "1px solid rgba(239,68,68,0.5)" }}
                               onClick={() => handleAction(req.id, "Rejected")}>
                               <XCircle size={18} /> Reject
                             </button>
                           </div>
                         )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-5 opacity-50" style={{ color: "#a8a29e" }}>No {filterStatus.toLowerCase()} requests found.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scanline {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .scanline-anim {
          animation: scanline 8s linear infinite;
        }
        .custom-select {
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fbbf24' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1em;
        }
      `}</style>
    </div>
  );
};

export default LeaveApproval;
