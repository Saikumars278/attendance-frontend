import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../components/Images/image.png";
import { API_BASE_URL } from "../config";
import { User, Lock, ArrowRight, ShieldCheck } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ employee_id: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showModal, setShowModal] = useState(false);

  // Redirect to dashboard if already logged in
  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: formData.employee_id,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.user.is_admin) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          navigate("/dashboard");
        } else {
          setErrorMessage("Access denied. This login is for administrators only.");
          setShowModal(true);
        }
      } else {
        setErrorMessage(data.error || "Invalid Credentials");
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
    <div className="container-fluid p-0" style={{ height: "100vh", overflow: "hidden" }}>
      <div className="row g-0 h-100">
        {/* Left Side: Brand Panel */}
        <div 
          className="col-lg-6 d-none d-lg-flex flex-column justify-content-center align-items-center text-white"
          style={{ 
            background: "linear-gradient(135deg, #6610f2, #4b0082)",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {/* Animated Background Circles */}
          <div style={{
            position: "absolute",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.1)",
            top: "-100px",
            left: "-100px",
          }} />
          <div style={{
            position: "absolute",
            width: "300px",
            height: "300px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.05)",
            bottom: "50px",
            right: "-50px",
          }} />

          <div className="text-center z-1 p-5">
            <div className="bg-white p-4 rounded-circle mb-4 d-inline-block shadow-lg">
              <img src={logo} alt="Company " style={{ height: "80px" }} />
            </div>
            <h1 className="display-4 fw-bold mb-3">Admin Portal</h1>
            <p className="lead mb-4 opacity-75">Secure Access for Management & Administration</p>
            <div className="d-flex justify-content-center gap-4 mt-5">
               <div className="text-center">
                  <div className="bg-white bg-opacity-10 p-3 rounded-4 mb-2">
                    <ShieldCheck size={32} />
                  </div>
                  <small>Secure</small>
               </div>
               <div className="text-center">
                  <div className="bg-white bg-opacity-10 p-3 rounded-4 mb-2">
                    <ArrowRight size={32} />
                  </div>
                  <small>Fast</small>
               </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div 
          className="col-lg-6 d-flex justify-content-center align-items-center"
          style={{ 
            background: "linear-gradient(135deg, #8db7b3, #7dd7d7)",
          }}
        >
          <div className="w-100 p-4" style={{ maxWidth: "450px" }}>
            <div 
              className="card shadow-lg p-5 border-0"
              style={{ 
                borderRadius: "24px",
                background: "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(10px)",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
              }}
            >
              <div className="text-center mb-4">
                <div className="d-lg-none mb-3">
                  <img src={logo} alt="Logo" style={{ height: "60px" }} />
                </div>
                <h2 className="fw-bold mb-1" style={{ color: "#6610f2" }}>Welcome Back</h2>
                <p className="text-muted small">Enter your admin credentials to continue</p>
              </div>

              <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label className="form-label fw-bold small text-secondary">ADMIN ID</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0 border-0 rounded-start-4 ps-3">
                      <User size={18} className="text-muted" />
                    </span>
                    <input
                      type="text"
                      name="employee_id"
                      className="form-control border-start-0 border-0 rounded-end-4 bg-white py-3"
                      placeholder="Enter Admin ID"
                      value={formData.employee_id}
                      onChange={handleChange}
                      style={{ outline: "none", boxShadow: "none" }}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold small text-secondary">PASSWORD</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0 border-0 rounded-start-4 ps-3">
                      <Lock size={18} className="text-muted" />
                    </span>
                    <input
                      type="password"
                      name="password"
                      className="form-control border-start-0 border-0 rounded-end-4 bg-white py-3"
                      placeholder="Enter Password"
                      value={formData.password}
                      onChange={handleChange}
                      style={{ outline: "none", boxShadow: "none" }}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn w-100 mt-4 py-3 fw-bold text-white shadow-lg"
                  style={{
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, #6610f2, #7e22ce)",
                    border: "none",
                    transition: "transform 0.2s"
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  ) : "Access Dashboard"}
                </button>

                <div className="text-center mt-4 pt-2">
                   <Link to="/" className="text-decoration-none small fw-bold" style={{ color: "#6610f2" }}>
                     Employee Portal Login <ArrowRight size={14} className="ms-1" />
                   </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Error Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "20px" }}>
              <div className="modal-header border-0 pb-0 justify-content-end">
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body text-center p-5 pt-0">
                <div className="bg-danger bg-opacity-10 p-3 rounded-circle d-inline-block mb-3">
                  <Lock className="text-danger" size={32} />
                </div>
                <h4 className="fw-bold mb-2">Access Error</h4>
                <p className="text-muted mb-4">{errorMessage}</p>
                <button 
                  className="btn btn-primary w-100 py-2 fw-bold" 
                  style={{ background: "#6610f2", border: "none", borderRadius: "12px" }}
                  onClick={() => setShowModal(false)}
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLogin;
