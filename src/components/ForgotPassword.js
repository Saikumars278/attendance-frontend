import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, User, Lock, ShieldCheck, CheckCircle, AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../config";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    employee_id: "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showModal, setShowModal] = useState(false);

  const dark = "#0f0a00";
  const gold = "#fbbf24";
  const darkGlass = "linear-gradient(135deg, rgba(26,18,0,0.8) 0%, rgba(17,14,2,0.9) 100%)";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.new_password !== formData.confirm_password) {
      setErrorMessage("New password and confirm password do not match!");
      setShowModal(true);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/accounts/forgot-password/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(data.message || "Password reset successfully! Please login.");
        setErrorMessage("");
        setShowModal(true);

        setTimeout(() => {
          navigate("/"); // redirect to login
        }, 2000);
      } else {
        setErrorMessage(data.error || "Failed to reset password.");
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error:", error);
      setErrorMessage("Something went wrong. Try again later.");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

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

      <div className="flex-grow-1 d-flex justify-content-center align-items-center p-3 position-relative" style={{ zIndex: 2 }}>
        <div
          className="card p-4 p-md-5 w-100 border-0"
          style={{
            maxWidth: "480px",
            background: darkGlass,
            borderRadius: "24px",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(251, 191, 36, 0.15)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(251,191,36,0.05) inset"
          }}
        >
          <div className="text-center mb-4">
            <div className="d-inline-flex p-3 rounded-circle mb-3" style={{ background: "rgba(251,191,36,0.1)", border: `1px solid rgba(251,191,36,0.3)` }}>
              <KeyRound size={40} color={gold} />
            </div>
            <h3 className="fw-bold mb-1 text-white" style={{ letterSpacing: "-0.5px" }}>
              Reset <span style={{ color: gold }}>Password</span>
            </h3>
            <p className="small mb-0 mt-1" style={{ color: "#a8a29e" }}>Update your security credentials</p>
          </div>

          <form onSubmit={handleResetPassword}>
            <div className="mb-3">
              <label className="form-label fw-semibold small mb-1" style={{ color: "#d6d3d1" }}>Employee ID</label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)" }}>
                  <User size={18} color={gold} />
                </span>
                <input
                  type="text"
                  name="employee_id"
                  className="form-control border-start-0 py-2 custom-input"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)", color: "#fff" }}
                  placeholder="Enter your ID"
                  value={formData.employee_id}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold small mb-1" style={{ color: "#d6d3d1" }}>Current Password</label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)" }}>
                  <Lock size={18} color={gold} />
                </span>
                <input
                  type="password"
                  name="current_password"
                  className="form-control border-start-0 py-2 custom-input"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)", color: "#fff" }}
                  placeholder="Enter current password"
                  value={formData.current_password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold small mb-1" style={{ color: "#d6d3d1" }}>New Password</label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)" }}>
                  <ShieldCheck size={18} color={gold} />
                </span>
                <input
                  type="password"
                  name="new_password"
                  className="form-control border-start-0 py-2 custom-input"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)", color: "#fff" }}
                  placeholder="Create new password"
                  value={formData.new_password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold small mb-1" style={{ color: "#d6d3d1" }}>Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text border-end-0" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)" }}>
                  <CheckCircle size={18} color={gold} />
                </span>
                <input
                  type="password"
                  name="confirm_password"
                  className="form-control border-start-0 py-2 custom-input"
                  style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(251,191,36,0.2)", color: "#fff" }}
                  placeholder="Confirm new password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn w-100 py-3 fw-bold d-flex justify-content-center align-items-center gap-2 hover-lift"
              style={{
                borderRadius: "12px",
                background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
                color: "#451a03",
                border: "none",
                transition: "all 0.3s ease",
                boxShadow: "0 4px 15px rgba(251,191,36,0.2)"
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-border spinner-border-sm" role="status"></div>
                  Resetting Securely...
                </>
              ) : (
                "Reset Password"
              )}
            </button>
            <div className="text-center mt-4">
              <button
                type="button"
                className="btn btn-link text-decoration-none"
                style={{ color: gold, fontWeight: "600", letterSpacing: "0.5px" }}
                onClick={() => navigate("/")}
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Styled Modal */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(15px)", zIndex: 2000 }}
        >
          <div
            className="p-4 text-center rounded-4 shadow-lg"
            style={{
              background: darkGlass,
              border: "1px solid rgba(251,191,36,0.2)",
              maxWidth: "380px",
              width: "90%",
              animation: "fadeInUp 0.3s ease",
            }}
          >
            <div className="mb-3">
              {successMessage ? (
                <div className="d-inline-block p-3 rounded-circle" style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)" }}>
                  <CheckCircle size={40} color="#4ade80" />
                </div>
              ) : (
                <div className="d-inline-block p-3 rounded-circle" style={{ background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.3)" }}>
                  <AlertCircle size={40} color="#f87171" />
                </div>
              )}
            </div>
            
            <h4 className={`fw-bold`} style={{ color: successMessage ? "#4ade80" : "#f87171" }}>
              {successMessage ? "Success!" : "Reset Failed"}
            </h4>
            
            <p className="mt-2 mb-4" style={{ color: "#d6d3d1" }}>
              {successMessage || errorMessage}
            </p>
            
            <button
              className={`btn w-100 py-2 rounded-3 fw-bold`}
              style={{
                 background: successMessage ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)",
                 color: successMessage ? "#4ade80" : "#fca5a5",
                 border: `1px solid ${successMessage ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}` 
              }}
              onClick={() => setShowModal(false)}
            >
              Continue
            </button>
          </div>
        </div>
      )}
      <style>{`
        @keyframes fadeInUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes scanline {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .scanline-anim {
          animation: scanline 8s linear infinite;
        }
        .custom-input::placeholder {
          color: rgba(255,255,255,0.4) !important;
        }
        .custom-input:focus {
          border-color: rgba(251,191,36,0.5) !important;
          box-shadow: none !important;
          background: rgba(255,255,255,0.08) !important;
          color: #fff !important;
        }
        .hover-lift:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(251,191,36,0.3) !important;
        }
      `}</style>
    </div>
  );
};

export default ForgotPasswordPage;
