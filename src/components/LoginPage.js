import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../components/Images/image.png";
import { apiRequest } from "../utils/api";

/* ═══════════════════════════════════════════════════════
   GOLDEN CORPORATE THEME  –  Employee Login
   Layout: Centered luxury card over full-bleed bg
═══════════════════════════════════════════════════════ */

const keyframes = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  @keyframes shimmer {
    0%   { transform: translateX(-100%) rotate(30deg); }
    100% { transform: translateX(300%) rotate(30deg); }
  }
  @keyframes rotateRing {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes rotateRingRev {
    from { transform: rotate(0deg); }
    to   { transform: rotate(-360deg); }
  }
  @keyframes fadeUp {
    from { opacity:0; transform: translateY(24px); }
    to   { opacity:1; transform: translateY(0); }
  }
  @keyframes pulse-gold {
    0%,100% { box-shadow: 0 0 0 0 rgba(234,179,8,0.25); }
    50%     { box-shadow: 0 0 0 16px rgba(234,179,8,0); }
  }
  @keyframes scanline {
    0%   { top: -4px; }
    100% { top: 100%; }
  }

  .gold-btn {
    background: linear-gradient(135deg, #d97706 0%, #f59e0b 40%, #fbbf24 70%, #d97706 100%) !important;
    background-size: 200% auto !important;
    transition: all 0.4s ease !important;
    position: relative;
    overflow: hidden;
  }
  .gold-btn::after {
    content:'';
    position:absolute;
    top:0; left:-80%;
    width:60%; height:100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
    animation: shimmer 2.8s ease-in-out infinite;
  }
  .gold-btn:hover {
    background-position: right center !important;
    transform: translateY(-2px) !important;
    box-shadow: 0 14px 36px rgba(234,179,8,0.45) !important;
  }
  .gold-btn:active { transform: translateY(0) !important; }
  .gold-btn:disabled { opacity: 0.65; }

  .field-gold {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(234,179,8,0.15);
    border-radius: 12px;
    padding: 14px 16px 14px 48px;
    font-size: 0.92rem;
    font-family: 'Inter', sans-serif;
    font-weight: 500;
    color: #f8fafc;
    outline: none;
    transition: all 0.25s;
  }
  .field-gold::placeholder { color: #4b5563; }
  .field-gold:focus {
    background: rgba(234,179,8,0.05);
    border-color: rgba(234,179,8,0.55);
    box-shadow: 0 0 0 4px rgba(234,179,8,0.12);
  }

  .login-card-animate { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both; }
  .forgot-gold { color: #f59e0b; font-size:0.8rem; font-weight:600; text-decoration:none; }
  .forgot-gold:hover { color:#fbbf24; text-decoration:underline; }

  .ring1 { animation: rotateRing    22s linear infinite; }
  .ring2 { animation: rotateRingRev 16s linear infinite; }
  .ring3 { animation: rotateRing    30s linear infinite; }
  .scanline-anim { animation: scanline 3s linear infinite; }

  input::-ms-reveal, input::-ms-clear { display: none; }

  /* ══════════════════════════════════
     RESPONSIVE CLASSES
  ══════════════════════════════════ */

  /* Main card flex wrapper */
  .login-card-inner {
    display: flex;
    width: 100%;
    max-width: 920px;
    min-height: 560px;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid rgba(234,179,8,0.18);
    box-shadow: 0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(234,179,8,0.08) inset;
    background: linear-gradient(135deg, #1a1506 0%, #110e02 100%);
    position: relative;
    z-index: 2;
  }

  /* Left decorative panel */
  .left-deco-panel {
    flex: 0 0 280px;
    background: linear-gradient(160deg, #1e1600 0%, #2a1d00 60%, #1a1200 100%);
    border-right: 1px solid rgba(234,179,8,0.12);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 28px;
    position: relative;
    overflow: hidden;
  }

  /* Right form panel */
  .right-form-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 52px 48px;
  }

  /* Stat pill row */
  .stat-pills { width: 100%; display: flex; flex-direction: column; gap: 10px; margin-top: 24px; }

  /* Form footer */
  .form-footer-row {
    margin-top: 32px;
    padding-top: 22px;
    border-top: 1px solid rgba(234,179,8,0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
  }

  /* ── Tablet  (≤ 900px) ── */
  @media (max-width: 900px) {
    .login-card-inner { max-width: 800px; }
    .left-deco-panel  { flex: 0 0 230px; padding: 36px 20px; }
    .right-form-panel { padding: 40px 36px; }
  }

  /* ── Phablet / large phone  (≤ 680px) ── */
  @media (max-width: 680px) {
    .login-card-inner {
      flex-direction: column;
      min-height: unset;
      border-radius: 22px;
      max-width: 480px;
    }
    .left-deco-panel {
      flex: unset;
      width: 100%;
      padding: 28px 24px;
      border-right: none;
      border-bottom: 1px solid rgba(234,179,8,0.12);
      min-height: 200px;
    }
    .ring1, .ring2, .ring3 { display: none; }
    .stat-pills { display: none; }
    .logo-ring { width: 72px !important; height: 72px !important; }
    .logo-img  { width: 50px !important; height: 50px !important; }
    .deco-corner-tl,
    .deco-corner-br { display: none; }
    .right-form-panel { padding: 32px 24px; }
    .form-title-text  { font-size: 1.55rem !important; }
    .form-footer-row  { flex-direction: column; align-items: flex-start; gap: 8px; }
    .brand-title-row { align-items: center !important; gap: 14px !important; margin-bottom: 24px !important; }
    .form-gold-icon  { width: 42px !important; height: 42px !important; font-size: 1.1rem !important; }
  }

  /* ── Small phone  (≤ 420px) ── */
  @media (max-width: 420px) {
    .login-card-inner { border-radius: 16px; }
    .left-deco-panel  { min-height: 160px; padding: 20px 18px; }
    .right-form-panel { padding: 24px 18px; }
    .field-gold       { padding: 12px 14px 12px 44px; font-size: 0.88rem; }
    .form-title-text  { font-size: 1.35rem !important; }
    .gold-btn         { padding: 13px !important; font-size: 0.88rem !important; }
    .brand-name-text  { font-size: 1rem !important; }
    .company-label    { font-size: 0.6rem !important; }
  }

  /* ── Large desktop  (≥ 1200px) ── */
  @media (min-width: 1200px) {
    .login-card-inner { max-width: 1000px; }
    .left-deco-panel  { flex: 0 0 320px; }
    .right-form-panel { padding: 60px 60px; }
  }
`;

/* ─── Colour tokens ─────────────────────────────── */
const gold    = "#f59e0b";
const goldD   = "#d97706";
const goldL   = "#fbbf24";
const dark    = "#0c0a00";   // deep warm black
const dark2   = "#141007";
const panel   = "#1a1506";   // card bg

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData]       = useState({ employee_id: "", password: "" });
  const [loading, setLoading]         = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showModal, setShowModal]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  React.useEffect(() => {
    if (localStorage.getItem("token")) navigate("/dashboard", { replace: true });
  }, [navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await apiRequest("/api/accounts/login/", {
        method: "POST",
        body: JSON.stringify({ employee_id: formData.employee_id, password: formData.password }),
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      if (err.message !== "Session expired") {
        setErrorMessage(err.message || "Invalid Employee ID or Password");
        setShowModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{keyframes}</style>

      {/* ── Full-screen wrapper ── */}
      <div style={{
        minHeight: "100vh",
        width: "100vw",
        background: `radial-gradient(ellipse at 30% 20%, rgba(120,80,0,0.25) 0%, transparent 55%),
                     radial-gradient(ellipse at 75% 80%, rgba(100,60,0,0.2) 0%, transparent 50%),
                     ${dark}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        position: "relative",
        overflowX: "hidden",
        overflowY: "auto",
        fontFamily: "'Inter', sans-serif",
      }}>

        {/* ── Decorative background grid ── */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage:
            "linear-gradient(rgba(234,179,8,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(234,179,8,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />

        {/* ── Scanline effect ── */}
        <div className="scanline-anim" style={{
          position: "absolute", left: 0, width: "100%", height: 3,
          background: "linear-gradient(90deg, transparent, rgba(234,179,8,0.08), transparent)",
          pointerEvents: "none", zIndex: 1,
        }} />

        {/* ── Rotating decorative rings (large, background) ── */}
        <div style={{ position: "absolute", left: -180, top: "50%", transform: "translateY(-50%)", zIndex: 0, opacity: 0.18 }}>
          {[300, 220, 140].map((s, i) => (
            <div key={i} className={i % 2 === 0 ? "ring1" : "ring2"} style={{
              position: "absolute",
              width: s, height: s,
              borderRadius: "50%",
              border: `1px solid ${gold}`,
              top: "50%", left: "50%",
              transform: "translate(-50%,-50%)",
            }} />
          ))}
        </div>

        <div style={{ position: "absolute", right: -180, top: "50%", transform: "translateY(-50%)", zIndex: 0, opacity: 0.15 }}>
          {[340, 240, 140].map((s, i) => (
            <div key={i} className={i % 2 === 0 ? "ring2" : "ring1"} style={{
              position: "absolute",
              width: s, height: s,
              borderRadius: "50%",
              border: `1px dashed ${goldL}`,
              top: "50%", left: "50%",
              transform: "translate(-50%,-50%)",
            }} />
          ))}
        </div>

        {/* ══════════════════════════════════════════════
            MAIN CARD  —  Two-column inner layout
        ══════════════════════════════════════════════ */}
        <div className="login-card-animate login-card-inner">

          {/* ── LEFT DECORATIVE COLUMN ── */}
          <div className="left-deco-panel">
            {/* Gold corner accent top-left */}
            <div className="deco-corner-tl" style={{
              position: "absolute", top: 0, left: 0, width: 120, height: 120,
              background: "linear-gradient(135deg, rgba(234,179,8,0.15), transparent)",
              borderBottomRightRadius: "100%",
            }} />
            {/* Gold corner accent bottom-right */}
            <div className="deco-corner-br" style={{
              position: "absolute", bottom: 0, right: 0, width: 100, height: 100,
              background: "linear-gradient(315deg, rgba(234,179,8,0.12), transparent)",
              borderTopLeftRadius: "100%",
            }} />

            {/* Rotating ring behind logo */}
            <div className="ring3" style={{
              position: "absolute", width: 190, height: 190, borderRadius: "50%",
              border: `1px solid rgba(234,179,8,0.25)`,
              top: "50%", left: "50%", transform: "translate(-50%,-50%) rotate(0deg)",
            }} />
            <div className="ring2" style={{
              position: "absolute", width: 230, height: 230, borderRadius: "50%",
              border: `1px dashed rgba(234,179,8,0.12)`,
              top: "50%", left: "50%", transform: "translate(-50%,-50%)",
            }} />

            {/* Logo */}
            <div className="logo-ring" style={{
              width: 100, height: 100, borderRadius: "50%",
              border: `2px solid rgba(234,179,8,0.4)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(234,179,8,0.06)",
              animation: "pulse-gold 3s ease-in-out infinite",
              marginBottom: 24, position: "relative", zIndex: 1,
            }}>
              <img className="logo-img" src={logo} alt="Logo" style={{ width: 70, height: 70, objectFit: "contain", filter: "drop-shadow(0 4px 12px rgba(234,179,8,0.3))" }} />
            </div>

            {/* Company name */}
            <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
              <div className="company-label" style={{ fontSize: "0.65rem", fontWeight: 700, color: gold, textTransform: "uppercase", letterSpacing: "2px", marginBottom: 6 }}>
                Enterprise Portal
              </div>
              <div className="brand-name-text" style={{ fontSize: "1.15rem", fontWeight: 800, color: "#f8fafc", letterSpacing: "-0.3px", lineHeight: 1.2 }}>
                Company<br />Technologies
              </div>

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "20px 0" }}>
                <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, transparent, rgba(234,179,8,0.4))" }} />
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: gold }} />
                <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, rgba(234,179,8,0.4), transparent)" }} />
              </div>

              <div style={{ fontSize: "0.78rem", color: "#78716c", lineHeight: 1.6, fontWeight: 400 }}>
                Workforce management<br />& attendance tracking
              </div>
            </div>

            {/* Stat pills */}
            <div className="stat-pills" style={{ position: "relative", zIndex: 1 }}>
              {[
                { icon: "bi-people-fill",       label: "Employees",    val: "248", color: "#fbbf24" },
                { icon: "bi-check-circle-fill",  label: "Present Today", val: "96%", color: "#34d399" },
                { icon: "bi-calendar-check-fill",label: "This Month",   val: "98%", color: "#60a5fa" },
              ].map((s, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 12, padding: "10px 14px",
                }}>
                  <i className={`bi ${s.icon}`} style={{ color: s.color, fontSize: "1rem", width: 20, textAlign: "center" }} />
                  <span style={{ color: "#94a3b8", fontSize: "0.75rem", fontWeight: 500, flex: 1 }}>{s.label}</span>
                  <span style={{ color: s.color, fontSize: "0.82rem", fontWeight: 800 }}>{s.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT FORM COLUMN ── */}
          <div className="right-form-panel">

            {/* Top bar */}
            <div className="brand-title-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
              <div>
                {/* Gold horizontal rule */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 28, height: 2, background: `linear-gradient(90deg, ${goldD}, ${goldL})`, borderRadius: 2 }} />
                  <span style={{ fontSize: "0.65rem", fontWeight: 700, color: gold, textTransform: "uppercase", letterSpacing: "1.5px" }}>
                    Secure Access
                  </span>
                </div>
                <div className="form-title-text" style={{ fontSize: "2rem", fontWeight: 900, color: "#f8fafc", letterSpacing: "-0.8px", lineHeight: 1.1 }}>
                  Welcome Back
                </div>
                <div style={{ fontSize: "0.88rem", color: "#78716c", fontWeight: 400, marginTop: 6 }}>
                  Sign in with your employee credentials
                </div>
              </div>
              {/* Gold badge icon */}
              <div className="form-gold-icon" style={{
                width: 52, height: 52, borderRadius: 16,
                background: `linear-gradient(135deg, ${goldD}, ${goldL})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.4rem", color: "#1a1200",
                boxShadow: `0 8px 24px rgba(234,179,8,0.35)`,
                flexShrink: 0,
              }}>
                <i className="bi bi-person-badge-fill" />
              </div>
            </div>

            {/* ── Form ── */}
            <form onSubmit={handleLogin} noValidate>

              {/* Employee ID */}
              <div style={{ marginBottom: 6, fontSize: "0.68rem", fontWeight: 700, color: "#78716c", textTransform: "uppercase", letterSpacing: "0.9px" }}>
                Employee ID
              </div>
              <div style={{ position: "relative", marginBottom: 20 }}>
                <i className="bi bi-person-badge" style={{
                  position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
                  color: "#57534e", fontSize: "1rem", pointerEvents: "none", zIndex: 1,
                }} />
                <input
                  type="text"
                  name="employee_id"
                  id="employee_id"
                  className="field-gold"
                  placeholder="EMP001"
                  value={formData.employee_id}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>

              {/* Password */}
              <div style={{ marginBottom: 6, fontSize: "0.68rem", fontWeight: 700, color: "#78716c", textTransform: "uppercase", letterSpacing: "0.9px" }}>
                Password
              </div>
              <div style={{ position: "relative", marginBottom: 14 }}>
                <i className="bi bi-lock" style={{
                  position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
                  color: "#57534e", fontSize: "1rem", pointerEvents: "none", zIndex: 1,
                }} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  id="password"
                  className="field-gold"
                  style={{ paddingRight: 50 }}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#57534e", cursor: "pointer", fontSize: "1rem", padding: 4 }}
                  title="Toggle password visibility"
                >
                  <i className={`bi bi-eye${showPassword ? "-slash" : ""}`} />
                </button>
              </div>

              {/* Forgot password */}
              <div style={{ textAlign: "right", marginBottom: 28 }}>
                <Link to="/forgot-password" className="forgot-gold">Forgot Password?</Link>
              </div>

              {/* Error inline */}
              {errorMessage && (
                <div style={{
                  background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: 12, padding: "12px 16px",
                  display: "flex", alignItems: "center", gap: 10,
                  color: "#fca5a5", fontSize: "0.85rem", fontWeight: 500,
                  marginBottom: 18,
                }}>
                  <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: "1rem" }} />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="gold-btn"
                disabled={loading}
                style={{
                  width: "100%", border: "none", borderRadius: 14,
                  padding: "15px", fontFamily: "'Inter', sans-serif",
                  fontSize: "0.95rem", fontWeight: 800,
                  color: "#1a1200", letterSpacing: "0.2px",
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  boxShadow: "0 8px 24px rgba(234,179,8,0.3)",
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" style={{ width: 18, height: 18, borderWidth: 2.5, color: "#1a1200" }} />
                    <span>Authenticating…</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Portal</span>
                    <div style={{
                      width: 28, height: 28, borderRadius: 9,
                      background: "rgba(26,18,0,0.2)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.85rem",
                    }}>
                      <i className="bi bi-arrow-right" />
                    </div>
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="form-footer-row">
              <span style={{ fontSize: "0.72rem", color: "#44403c" }}>
                &copy; {new Date().getFullYear()} Company Technologies
              </span>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                {[
                  { icon: "bi-shield-fill-check", label: "SSL Secured" },
                  { icon: "bi-lock-fill",         label: "Encrypted" },
                ].map((b, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.68rem", color: "#57534e", fontWeight: 600 }}>
                    <i className={`bi ${b.icon}`} style={{ color: "#854d0e" }} />
                    {b.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
          GOLD ERROR MODAL
      ══════════════════════════════════ */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)",
            zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: `linear-gradient(145deg, #1e1600, #150e00)`,
              border: "1px solid rgba(234,179,8,0.25)",
              borderRadius: 24, padding: "40px 36px",
              maxWidth: 380, width: "100%", textAlign: "center",
              boxShadow: "0 30px 80px rgba(0,0,0,0.8), 0 0 40px rgba(234,179,8,0.08)",
              position: "relative", overflow: "hidden",
            }}
          >
            {/* Gold top accent */}
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 3,
              background: `linear-gradient(90deg, transparent, ${goldD}, ${goldL}, ${goldD}, transparent)`,
            }} />

            <div style={{
              width: 68, height: 68, borderRadius: 20,
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 20px", fontSize: "1.8rem", color: "#ef4444",
            }}>
              <i className="bi bi-shield-x" />
            </div>

            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#f8fafc", marginBottom: 8 }}>
              Access Denied
            </div>
            <div style={{ color: "#78716c", fontSize: "0.88rem", marginBottom: 28, lineHeight: 1.6 }}>
              {errorMessage || "Invalid credentials. Please try again."}
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="gold-btn"
              style={{
                width: "100%", border: "none", borderRadius: 12,
                padding: "13px", fontFamily: "'Inter', sans-serif",
                fontSize: "0.9rem", fontWeight: 800,
                color: "#1a1200", cursor: "pointer",
                boxShadow: "0 6px 18px rgba(234,179,8,0.3)",
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default LoginPage;
