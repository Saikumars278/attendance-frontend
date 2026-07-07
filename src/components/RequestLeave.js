import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import {
  Send,
  ClipboardList,
  CheckCircle,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { API_BASE_URL } from "../config";

const emerald = "#34d399";
const dark = "#0f172a"; // slate-900
const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)";

const policies = [
  { icon: ShieldCheck, text: "24h Advance Notice Required", color: "#38bdf8" },
  { icon: ClipboardList, text: "14 Days Paid Leave / Annum", color: "#a78bfa" },
  { icon: CheckCircle, text: "Approval Workflow: Mandatory", color: "#4ade80" },
  { icon: AlertCircle, text: "Real-time Status Tracking", color: "#34d399" },
];

const RequestLeave = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showModal, setShowModal] = useState(false);
  const [isBalanceLoading, setIsBalanceLoading] = useState(true);
  const [leaveBalance, setLeaveBalance] = useState({ used: 0, total: 14 });

  const fetchBalance = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) { setIsBalanceLoading(false); return; }
    try {
      const response = await fetch(`${API_BASE_URL}/api/leave/history/`, {
        headers: { Authorization: `Token ${token}` },
      });
      if (response.ok) {
        const leaves = await response.json();
        const currentYear = new Date().getFullYear().toString();
        const used = leaves.reduce((acc, leave) => {
          const leaveYear = (leave.start_date || "").split("-")[0];
          const status = (leave.status || "").toLowerCase();
          const type = (leave.leave_type || "").toLowerCase();
          if (status === "approved" && leaveYear === currentYear && (type === "sick leave" || type === "casual leave")) {
            const start = new Date(`${leave.start_date}T00:00:00`);
            const end = new Date(`${leave.end_date}T00:00:00`);
            return acc + Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
          }
          return acc;
        }, 0);
        setLeaveBalance((prev) => ({ ...prev, used }));
      }
    } catch (err) {
      console.error("Failed to fetch balance:", err);
    } finally {
      setIsBalanceLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBalance();
    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [fetchBalance]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason) {
      setMessage({ type: "warning", text: "Please fill in all required fields." });
      return;
    }
    const token = localStorage.getItem("token");
    setIsSubmitting(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(`${API_BASE_URL}/api/leave/request/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Token ${token}` },
        body: JSON.stringify({
          leave_type: formData.leaveType,
          start_date: formData.startDate,
          end_date: formData.endDate,
          reason: formData.reason,
        }),
      });
      if (response.ok) {
        setShowModal(true);
        setFormData({ leaveType: "", startDate: "", endDate: "", reason: "" });
        fetchBalance();
      } else {
        const errorData = await response.json();
        setMessage({ type: "danger", text: errorData.error || "Failed to submit request." });
      }
    } catch (error) {
      console.error("Error submitting leave request:", error);
      setMessage({ type: "danger", text: "Connection error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalOk = () => { setShowModal(false); navigate("/dashboard"); };
  const usedPercent = leaveBalance.total ? leaveBalance.used / leaveBalance.total : 0;

  const BalanceWidget = ({ mobile = false }) => {
    const size = mobile ? 60 : 84;
    const center = mobile ? 30 : 42;
    const radius = mobile ? 26 : 38;
    const stroke = mobile ? 6 : 8;
    const dash = mobile ? 163 : 239;
    const offset = dash - dash * usedPercent;
    return (
      <div className="p-4 rounded-4 mb-0" style={{ background: "rgba(52,211,153,0.05)", border: "1px solid rgba(52,211,153,0.15)" }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0 text-white">Leave Balance</h6>
          <CheckCircle size={mobile ? 14 : 16} color={emerald} />
        </div>
        <div className="d-flex align-items-center gap-3">
          <div style={{ position: "relative", flexShrink: 0 }}>
            <svg width={size} height={size}>
              <circle cx={center} cy={center} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
              {!isBalanceLoading && (
                <circle cx={center} cy={center} r={radius} fill="none" stroke={emerald} strokeWidth={stroke}
                  strokeDasharray={dash} strokeDashoffset={offset} strokeLinecap="round"
                  transform={`rotate(-90 ${center} ${center})`}
                  style={{ transition: "stroke-dashoffset 1s ease" }}
                />
              )}
              {isBalanceLoading && (
                <circle cx={center} cy={center} r={radius} fill="none" stroke="rgba(52,211,153,0.2)" strokeWidth={stroke} />
              )}
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {isBalanceLoading
                ? <div style={{ width: "20px", height: "10px", borderRadius: "4px", background: "rgba(255,255,255,0.1)" }} />
                : <span className="fw-bold" style={{ color: emerald, fontSize: mobile ? "1rem" : "1.3rem" }}>{leaveBalance.used}</span>
              }
            </div>
          </div>
          <div>
            <p className="small mb-1" style={{ color: "#94a3b8" }}>Yearly Utilization</p>
            {isBalanceLoading
              ? <div style={{ width: "100px", height: "12px", borderRadius: "4px", background: "rgba(255,255,255,0.1)" }} />
              : <p className="fw-bold mb-0 text-white">{leaveBalance.total - leaveBalance.used} Days Available</p>
            }
          </div>
        </div>
      </div>
    );
  };

  const PolicyCard = () => (
    <div className="p-4 rounded-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="d-flex align-items-center gap-2 mb-3">
        <ShieldCheck size={18} color={emerald} />
        <h6 className="fw-bold mb-0 text-white">Quick Policies</h6>
      </div>
      <div className="d-flex flex-column gap-2">
        {policies.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="d-flex align-items-center gap-3 p-2 rounded-3" style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="p-2 rounded-3 flex-shrink-0" style={{ backgroundColor: `${item.color}20`, color: item.color }}>
                <Icon size={14} />
              </div>
              <span className="small" style={{ color: "#cbd5e1" }}>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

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

        <main className="container-fluid py-4 py-md-5">
          <div className="row g-4 justify-content-center mx-auto" style={{ maxWidth: "1100px" }}>

            {/* Left column: Form */}
            <div className="col-12 col-lg-7">
              {/* Mobile balance */}
              <div className="d-lg-none mb-3">
                <BalanceWidget mobile />
              </div>

              <div className="card border-0 overflow-hidden" style={{
                borderRadius: "24px",
                background: darkGlass,
                backdropFilter: "blur(15px)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,211,153,0.05) inset",
                border: "1px solid rgba(52,211,153,0.15)"
              }}>
                <div className="card-header border-0 py-4 px-4" style={{ background: "transparent", borderBottom: "1px solid rgba(52,211,153,0.2) !important" }}>
                  <div className="d-flex align-items-center gap-3">
                    <div className="p-2 rounded-3" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)" }}>
                      <ClipboardList color={emerald} size={24} />
                    </div>
                    <div>
                      <span className="small text-uppercase fw-bold d-block" style={{ color: "#94a3b8", letterSpacing: "1px", fontSize: "0.7rem" }}>Employee Service</span>
                      <h4 className="fw-bold mb-0 text-white">Leave Request</h4>
                      <p className="small mb-0 mt-1 d-none d-sm-block" style={{ color: "#94a3b8" }}>Fill in the details for your time off</p>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  {message.text && (
                    <div className="p-3 rounded-3 mb-4" style={{
                      background: message.type === "warning" ? "rgba(250,204,21,0.12)" : "rgba(248,113,113,0.12)",
                      border: `1px solid ${message.type === "warning" ? "rgba(250,204,21,0.3)" : "rgba(248,113,113,0.3)"}`,
                      color: message.type === "warning" ? "#facc15" : "#f87171"
                    }}>
                      {message.text}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="row g-4">
                    <div className="col-12">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Leave Category</label>
                      <select
                        name="leaveType"
                        className="form-select py-2 custom-input"
                        value={formData.leaveType}
                        onChange={handleChange}
                        style={{
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(52,211,153,0.2)",
                          color: formData.leaveType ? "#fff" : "rgba(255,255,255,0.4)"
                        }}
                        required
                      >
                        <option value="" style={{ background: dark, color: "#94a3b8" }}>Choose leave type...</option>
                        <option value="Sick Leave" style={{ background: dark, color: "#fff" }}>Sick Leave</option>
                        <option value="Casual Leave" style={{ background: dark, color: "#fff" }}>Casual Leave</option>
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Start Date</label>
                      <input
                        type="date"
                        name="startDate"
                        className="form-control py-2 custom-input"
                        value={formData.startDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split("T")[0]}
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff" }}
                        required
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>End Date</label>
                      <input
                        type="date"
                        name="endDate"
                        className="form-control py-2 custom-input"
                        value={formData.endDate}
                        onChange={handleChange}
                        min={formData.startDate || new Date().toISOString().split("T")[0]}
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff" }}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Reason</label>
                      <textarea
                        name="reason"
                        className="form-control py-2 custom-input"
                        rows="3"
                        placeholder="Why do you need this leave?"
                        value={formData.reason}
                        onChange={handleChange}
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff", resize: "none" }}
                        required
                      />
                    </div>

                    <div className="col-12 pt-1">
                      <button
                        type="submit"
                        className="btn w-100 py-3 fw-bold d-flex justify-content-center align-items-center gap-2 hover-lift"
                        style={{
                          borderRadius: "12px",
                          background: "linear-gradient(135deg, #34d399 0%, #059669 100%)",
                          color: "#022c22",
                          border: "none",
                          transition: "all 0.3s ease",
                          boxShadow: "0 4px 15px rgba(52,211,153,0.2)"
                        }}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <><span className="spinner-border spinner-border-sm" /> Submitting...</>
                        ) : (
                          <><Send size={18} /> Submit Request</>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Mobile policy */}
              <div className="d-lg-none mt-3">
                <PolicyCard />
              </div>
            </div>

            {/* Right sidebar (desktop) */}
            <div className="col-12 col-lg-5 d-none d-lg-flex flex-column gap-3">
              <BalanceWidget />
              <PolicyCard />
            </div>

          </div>
        </main>
      </div>

      {/* Success Modal */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(15px)", zIndex: 2000 }}
        >
          <div
            className="p-4 text-center rounded-4 shadow-lg"
            style={{
              background: darkGlass,
              border: "1px solid rgba(52,211,153,0.2)",
              maxWidth: "380px",
              width: "90%",
              animation: "fadeInUp 0.3s ease",
            }}
          >
            <div className="mb-3">
              <div className="d-inline-block p-3 rounded-circle" style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)" }}>
                <CheckCircle size={56} color="#4ade80" />
              </div>
            </div>
            <h3 className="fw-bold" style={{ color: "#4ade80" }}>Request Finalized</h3>
            <p className="mt-2 mb-4" style={{ color: "#cbd5e1" }}>
              Your request has been enqueued for management review.
            </p>
            <button
              className="btn w-100 py-2 rounded-3 fw-bold"
              style={{ background: "rgba(74,222,128,0.15)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.3)" }}
              onClick={handleModalOk}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .custom-input::placeholder { color: rgba(255,255,255,0.4) !important; }
        .custom-input:focus {
          border-color: rgba(52,211,153,0.5) !important;
          box-shadow: none !important;
          background: rgba(255,255,255,0.08) !important;
          color: #fff !important;
        }
        input[type="date"]::-webkit-calendar-picker-indicator {
          filter: invert(65%) sepia(53%) saturate(1000%) hue-rotate(100deg) brightness(95%) contrast(90%);
        }
        .hover-lift:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(52,211,153,0.3) !important;
        }
      `}</style>
    </div>
  );
};

export default RequestLeave;