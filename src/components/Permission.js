import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { CheckCircle, Send, User, Clock, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";

const dark = "#0f172a"; // slate-900
const emerald = "#34d399";
const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)";

const EmployeePermissionForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    employeeName: "",
    employeeId: "",
    startTime: "",
    endTime: "",
    reason: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchEmployee = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage({ type: "warning", text: "Please login first." });
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/employee/me/`, {
          headers: { Authorization: `Token ${token}` },
        });

        const data = await response.json();

        if (response.ok) {
          setFormData((prev) => ({
            ...prev,
            employeeName: data.name || "",
            employeeId: data.employeeId || "",
          }));
        } else {
          setMessage({
            type: "warning",
            text: "Employee details not found. Please login again.",
          });
        }
      } catch (error) {
        console.error(error);
        setMessage({
          type: "danger",
          text: "Failed to fetch employee info.",
        });
      }
    };

    fetchEmployee();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.startTime || !formData.endTime || !formData.reason) {
      setMessage({ type: "warning", text: "Please fill in all fields." });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/permission/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          start_time: formData.startTime,
          end_time: formData.endTime,
          reason: formData.reason,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setShowModal(true);
        setFormData((prev) => ({
          ...prev,
          startTime: "",
          endTime: "",
          reason: "",
        }));
      } else {
        setMessage({
          type: "danger",
          text: data.error || "Failed to submit request.",
        });
      }
    } catch (error) {
      console.error(error);
      setMessage({
        type: "danger",
        text: "An error occurred while submitting request.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalOk = () => {
    setShowModal(false);
    navigate("/dashboard");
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

        <main className="container py-4 py-md-5">
          <div className="mx-auto" style={{ maxWidth: "600px" }}>
            <div className="card border-0 overflow-hidden" style={{ 
              borderRadius: "24px", 
              background: darkGlass,
              border: "1px solid rgba(52,211,153,0.15) !important",
              backdropFilter: "blur(15px)",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,211,153,0.05) inset"
            }}>
              
              <div className="card-header border-0 py-4 px-4" style={{ background: "transparent", borderBottom: "1px solid rgba(52,211,153,0.2) !important" }}>
                <div className="d-flex align-items-center gap-3">
                  <div className="p-2 rounded-3" style={{ background: "rgba(52,211,153,0.1)", border: `1px solid rgba(52,211,153,0.3)` }}>
                    <Clock color={emerald} size={28} />
                  </div>
                  <div>
                    <span className="small d-block text-uppercase fw-bold" style={{ color: "#94a3b8", letterSpacing: "1px", fontSize: "0.7rem" }}>Employee Service</span>
                    <h4 className="fw-bold mb-0 text-white">Permission Request</h4>
                    <p className="small mb-0 mt-1 d-none d-sm-block" style={{ color: "#94a3b8" }}>Submit short absence permission details</p>
                  </div>
                </div>
              </div>

              <div className="card-body p-4">
                {message.text && (
                  <div className={`alert p-3 rounded-3 mb-4`} style={{ 
                    background: message.type === "warning" ? "rgba(250,204,21,0.15)" : message.type === "danger" ? "rgba(248,113,113,0.15)" : "rgba(74,222,128,0.15)",
                    border: `1px solid ${message.type === "warning" ? "rgba(250,204,21,0.3)" : message.type === "danger" ? "rgba(248,113,113,0.3)" : "rgba(74,222,128,0.3)"}`,
                    color: message.type === "warning" ? "#facc15" : message.type === "danger" ? "#f87171" : "#4ade80"
                  }}>
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Employee Name</label>
                    <div className="input-group">
                      <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(52,211,153,0.2)" }}>
                        <User size={18} color={emerald} />
                      </span>
                      <input
                        type="text"
                        name="employeeName"
                        value={formData.employeeName}
                        readOnly
                        className="form-control border-start-0 py-2 custom-input"
                        style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(52,211,153,0.2)", color: "#94a3b8" }}
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Employee ID</label>
                    <div className="input-group">
                      <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(52,211,153,0.2)" }}>
                        <User size={18} color={emerald} />
                      </span>
                      <input
                        type="text"
                        name="employeeId"
                        value={formData.employeeId}
                        readOnly
                        className="form-control border-start-0 py-2 custom-input"
                        style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(52,211,153,0.2)", color: "#94a3b8" }}
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Start Time</label>
                      <input
                        type="time"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleChange}
                        className="form-control py-2 custom-input"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff" }}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>End Time</label>
                      <input
                        type="time"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleChange}
                        className="form-control py-2 custom-input"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff" }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold small mb-1" style={{ color: "#cbd5e1" }}>Reason</label>
                    <textarea
                      name="reason"
                      rows="3"
                      value={formData.reason}
                      onChange={handleChange}
                      placeholder="Explain your reason..."
                      className="form-control py-2 custom-input"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(52,211,153,0.2)", color: "#fff", resize: "none" }}
                      required
                    />
                  </div>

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
                      <>
                        <span className="spinner-border spinner-border-sm" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Submit Request
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>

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
            
            <h4 className="fw-bold" style={{ color: "#4ade80" }}>
              Request Submitted!
            </h4>
            
            <p className="mt-2 mb-4" style={{ color: "#cbd5e1" }}>
              Your permission request has been sent successfully.
            </p>
            
            <button
              className="btn w-100 py-2 rounded-3 fw-bold"
              style={{
                 background: "rgba(74,222,128,0.15)",
                 color: "#4ade80",
                 border: "1px solid rgba(74,222,128,0.3)" 
              }}
              onClick={handleModalOk}
            >
              OK
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .custom-input::placeholder {
          color: rgba(255,255,255,0.4) !important;
        }
        .custom-input:focus {
          border-color: rgba(52,211,153,0.5) !important;
          box-shadow: none !important;
          background: rgba(255,255,255,0.08) !important;
          color: #fff !important;
        }
        input[type="time"]::-webkit-calendar-picker-indicator {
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

export default EmployeePermissionForm;