import React, { useState, useEffect, useCallback } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { apiRequest } from "../utils/api";
import {
  Clock, MapPin, User, Mail, LogIn, LogOut,
  CheckCircle2, AlertCircle, Building2, Home, Wifi
} from "lucide-react";

// --- Office geo-fence ---
const OFFICE_LAT = 8.1631162;
const OFFICE_LNG = 77.4108498;
const GEOFENCE_RADIUS_M = 10000;

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const dark = "#0f172a"; // slate-900
const emerald = "#34d399";
const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.85) 0%, rgba(15,23,42,0.92) 100%)";

const AttendancePage = () => {
  const [status, setStatus] = useState("Loading...");
  const [statusClass, setStatusClass] = useState("rgba(255,255,255,0.05) text-white");
  const [attendance, setAttendance] = useState({ date: "", checkIn: "", checkOut: "", status: "" });
  const [employee, setEmployee] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [locationStatus, setLocationStatus] = useState("");
  const [workMode, setWorkMode] = useState("Office");

  // GPS Pre-warm
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {},
        () => {},
        { enableHighAccuracy: false, maximumAge: 300000 }
      );
    }
  }, []);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (timeStr) => {
    if (!timeStr) return "--:--";
    const [hours, minutes] = timeStr.split(":");
    const date = new Date();
    date.setHours(hours);
    date.setMinutes(minutes);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
  };

  const fetchTodayAttendance = useCallback(async () => {
    try {
      const data = await apiRequest("/api/attendance/today/");
      setAttendance({
        date: data.attendance.date,
        checkIn: data.attendance.check_in,
        checkOut: data.attendance.check_out,
        status: data.attendance.status || "",
        workMode: data.attendance.work_mode || "Office",
      });
      setEmployee(data.employee);
      if (data.attendance.work_mode) setWorkMode(data.attendance.work_mode);

      if (data.attendance.check_in && !data.attendance.check_out) {
        setStatus(`Checked In at ${formatTime(data.attendance.check_in)}`);
        setStatusClass("rgba(74,222,128,0.1) text-success border border-success");
      } else if (data.attendance.check_in && data.attendance.check_out) {
        setStatus(`Shift Ended: ${formatTime(data.attendance.check_out)}`);
        setStatusClass("rgba(56,189,248,0.1) text-info border border-info");
      } else {
        setStatus("Waiting for Check-In");
        setStatusClass("rgba(52,211,153,0.1) text-warning border border-warning");
      }
    } catch (err) {
      if (err.message !== "Session expired") {
        setStatus("Error loading status");
        setStatusClass("rgba(239,68,68,0.1) text-danger border border-danger");
      }
    }
  }, []);

  useEffect(() => { fetchTodayAttendance(); }, [fetchTodayAttendance]);

  const performServerAction = async (type, extraBody = {}) => {
    setLoading(true);
    try {
      await apiRequest(`/api/attendance/${type}/`, {
        method: "POST",
        body: JSON.stringify(extraBody),
      });
      await fetchTodayAttendance();
    } catch (err) {
      setModalMessage(err.message || "Request failed. Please try again.");
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePunchIn = () => {
    if (workMode === "WFH") { performServerAction("checkin", { work_mode: "WFH" }); return; }
    if (!navigator.geolocation) {
      setModalMessage("GPS not supported on this device.");
      setShowErrorModal(true);
      return;
    }
    setLocationStatus("Verifying Location...");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const dist = Math.round(haversineDistance(latitude, longitude, OFFICE_LAT, OFFICE_LNG));
        setLocationStatus("");
        if (dist > GEOFENCE_RADIUS_M) {
          setLoading(false);
          setModalMessage(`Unauthorized: You are ${dist}m away from the office.`);
          setShowErrorModal(true);
          fetchTodayAttendance();
        } else {
          performServerAction("checkin", { latitude, longitude, work_mode: "Office" });
        }
      },
      (err) => {
        setLoading(false);
        setLocationStatus("");
        let errorMsg = "Unable to retrieve location.";
        if (err.code === err.PERMISSION_DENIED) errorMsg = "Location Access Denied. Please enable GPS permissions.";
        else if (err.code === err.TIMEOUT) errorMsg = "GPS request timed out. Please try again.";
        else if (err.code === err.POSITION_UNAVAILABLE) errorMsg = "Location information is unavailable.";
        setModalMessage(errorMsg);
        setShowErrorModal(true);
        fetchTodayAttendance();
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
    );
  };

  const handlePunchOut = () => performServerAction("checkout", {});

  const statusColor = statusClass.includes("text-success") ? "#4ade80"
    : statusClass.includes("text-info") ? "#38bdf8"
    : statusClass.includes("text-warning") ? emerald
    : "#f87171";

  const statusBorder = statusClass.includes("text-success") ? "rgba(74,222,128,0.3)"
    : statusClass.includes("text-info") ? "rgba(56,189,248,0.3)"
    : statusClass.includes("text-warning") ? "rgba(52,211,153,0.3)"
    : "rgba(248,113,113,0.3)";

  const hours = currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).replace(/ [AP]M/, '');
  const seconds = currentTime.toLocaleTimeString("en-US", { second: "2-digit" }).padStart(2, "0");
  const ampm = currentTime.getHours() >= 12 ? "PM" : "AM";
  const dateStr = currentTime.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div
      className="d-flex flex-column position-relative"
      style={{
        minHeight: "100dvh",
        backgroundColor: dark,
        fontFamily: "'Inter', sans-serif",
        overflowY: "auto",
        overflowX: "hidden"
      }}
    >
      <div className="position-relative d-flex flex-column" style={{ zIndex: 2, height: "100%" }}>
        <Navbar links={[{ name: "Dashboard", path: "/dashboard" }]} />

        {/* ── Main Content ── */}
        <div className="flex-grow-1 d-flex align-items-center justify-content-center px-3 px-md-4 py-4">
          <div className="w-100" style={{ maxWidth: "1000px" }}>
            <div className="row g-3 g-md-4 align-items-stretch">

              {/* ── LEFT: Clock Panel ── */}
              <div className="col-12 col-md-5">
                <div
                  className="h-100 d-flex flex-column justify-content-between p-4 rounded-4 position-relative overflow-hidden"
                  style={{
                    background: "linear-gradient(145deg, rgba(52,211,153,0.12) 0%, rgba(30,41,59,0.9) 60%)",
                    border: "1px solid rgba(52,211,153,0.25)",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.5), inset 0 0 30px rgba(52,211,153,0.04)",
                  }}
                >
                  {/* Glow orb */}
                  <div style={{
                    position: "absolute", top: "-30px", right: "-30px",
                    width: "160px", height: "160px", borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(52,211,153,0.15) 0%, transparent 70%)",
                    pointerEvents: "none"
                  }} />

                  {/* Top label */}
                  <div>
                    <span className="text-uppercase fw-bold" style={{ color: emerald, fontSize: "0.75rem", letterSpacing: "2px" }}>Live Time</span>
                    <div className="mt-3 d-flex align-items-center gap-3">
                      <span
                        className="fw-bold lh-1"
                        style={{ fontSize: "clamp(3.5rem, 12vw, 5.5rem)", color: "#fff", letterSpacing: "-2px", textShadow: `0 0 30px rgba(52,211,153,0.3)` }}
                      >
                        {hours}
                      </span>
                      <div className="d-flex flex-column justify-content-center">
                        <span className="fw-bold" style={{ color: emerald, fontSize: "1.4rem", lineHeight: 1 }}>{ampm}</span>
                        <span className="fw-bold" style={{ color: "#94a3b8", fontSize: "1.4rem", lineHeight: 1 }}>:{seconds}</span>
                      </div>
                    </div>
                    <p className="mt-3 mb-0 fw-semibold" style={{ color: "#cbd5e1", fontSize: "0.95rem" }}>{dateStr}</p>
                  </div>

                  <div className="mt-auto">
                    {/* Divider */}
                    <div style={{ height: "1px", background: "linear-gradient(90deg, transparent, rgba(52,211,153,0.3), transparent)", margin: "25px 0" }} />

                  {/* Employee info */}
                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex align-items-center gap-3 p-3 rounded-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="p-2 rounded-circle" style={{ background: "rgba(52,211,153,0.12)" }}>
                        <User size={16} color={emerald} />
                      </div>
                      <div className="min-w-0">
                        <p className="mb-0 small fw-bold text-white text-truncate">{employee.name || "—"}</p>
                        <p className="mb-0 text-truncate" style={{ color: "#94a3b8", fontSize: "0.72rem" }}>{employee.email || "—"}</p>
                      </div>
                    </div>

                    {/* Status pill */}
                    <div
                      className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 fw-bold"
                      style={{
                        background: `${statusColor}15`,
                        border: `1px solid ${statusBorder}`,
                        color: statusColor,
                        fontSize: "0.82rem",
                      }}
                    >
                      {attendance.checkIn ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                      <span className="text-truncate">{status}</span>
                    </div>
                  </div>
                  </div>
                </div>
              </div>

              {/* ── RIGHT: Controls Panel ── */}
              <div className="col-12 col-md-7">
                <div
                  className="h-100 d-flex flex-column p-4 rounded-4"
                  style={{
                    background: darkGlass,
                    border: "1px solid rgba(52,211,153,0.15)",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  {/* Header */}
                  <div className="mb-4">
                    <span className="text-uppercase fw-bold" style={{ color: emerald, fontSize: "0.65rem", letterSpacing: "2px" }}>Attendance</span>
                    <h2 className="fw-bold mb-0 text-white mt-1" style={{ fontSize: "clamp(1.3rem, 5vw, 1.8rem)" }}>
                      Clock <span style={{ color: emerald }}>In/Out</span>
                    </h2>
                    <p className="small mb-0 mt-1" style={{ color: "#94a3b8" }}>Mark your attendance for today</p>
                  </div>

                  {/* Check-in / Check-out time row */}
                  <div className="row g-2 mb-4">
                    {[
                      { label: "Check In", value: formatTime(attendance.checkIn), icon: LogIn, color: "#4ade80" },
                      { label: "Check Out", value: formatTime(attendance.checkOut), icon: LogOut, color: "#f87171" },
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <div key={i} className="col-6">
                          <div
                            className="p-3 rounded-3 text-center"
                            style={{
                              background: "rgba(255,255,255,0.03)",
                              border: `1px solid ${item.value !== "--:--" ? `${item.color}30` : "rgba(255,255,255,0.06)"}`,
                            }}
                          >
                            <Icon size={18} color={item.value !== "--:--" ? item.color : "#94a3b8"} className="mb-1" />
                            <p className="mb-0 fw-bold" style={{ color: item.value !== "--:--" ? item.color : "#cbd5e1", fontSize: "1rem" }}>{item.value}</p>
                            <p className="mb-0" style={{ color: "#94a3b8", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "1px" }}>{item.label}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Work Mode Toggle */}
                  {!attendance.checkIn ? (
                    <div className="mb-4">
                      <p className="small fw-bold mb-2 text-uppercase" style={{ color: "#94a3b8", fontSize: "0.65rem", letterSpacing: "1.5px" }}>Work Mode</p>
                      <div className="d-flex gap-2">
                        {[
                          { mode: "Office", icon: Building2, label: "Office", hint: "GPS required" },
                          { mode: "WFH", icon: Home, label: "Work From Home", hint: "No GPS" },
                        ].map(({ mode, icon: Icon, label, hint }) => (
                          <button
                            key={mode}
                            className="btn flex-fill py-3 d-flex flex-column align-items-center justify-content-center gap-1"
                            style={{
                              borderRadius: "14px",
                              background: workMode === mode
                                ? "linear-gradient(135deg, rgba(52,211,153,0.2), rgba(5,150,105,0.3))"
                                : "rgba(255,255,255,0.03)",
                              border: workMode === mode
                                ? `1.5px solid ${emerald}`
                                : "1.5px solid rgba(255,255,255,0.07)",
                              color: workMode === mode ? "#fff" : "#94a3b8",
                              transition: "all 0.25s ease",
                            }}
                            onClick={() => setWorkMode(mode)}
                            disabled={loading}
                          >
                            <Icon size={20} color={workMode === mode ? emerald : "#94a3b8"} />
                            <span className="fw-bold" style={{ fontSize: "0.8rem" }}>{label}</span>
                            <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>{hint}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4">
                      <p className="small fw-bold mb-2 text-uppercase" style={{ color: "#94a3b8", fontSize: "0.65rem", letterSpacing: "1.5px" }}>Work Mode</p>
                      <div className="d-flex align-items-center gap-3 p-3 rounded-3" style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.2)" }}>
                        {attendance.workMode === "WFH" ? <Home size={20} color={emerald} /> : <Building2 size={20} color={emerald} />}
                        <span className="fw-bold text-white">{attendance.workMode === "WFH" ? "Work From Home" : "Office Work"}</span>
                        <Wifi size={14} color="#4ade80" className="ms-auto" />
                      </div>
                    </div>
                  )}

                  {/* GPS status alert */}
                  {locationStatus && (
                    <div className="mb-3 d-flex align-items-center gap-3 p-3 rounded-3" style={{ background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.3)", color: "#7dd3fc", fontSize: "0.82rem", fontWeight: 600 }}>
                      <MapPin size={16} className="flex-shrink-0" />
                      {locationStatus}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="d-flex gap-3 mt-auto">
                    <button
                      className="btn flex-fill py-3 d-flex align-items-center justify-content-center gap-2 fw-bold hover-lift"
                      style={{
                        borderRadius: "14px",
                        background: attendance.checkIn
                          ? "rgba(74,222,128,0.05)"
                          : "linear-gradient(135deg, rgba(16,185,129,0.25), rgba(5,150,105,0.35))",
                        border: "1.5px solid rgba(16,185,129,0.5)",
                        color: "#4ade80",
                        fontSize: "1rem",
                        opacity: attendance.checkIn ? 0.5 : 1,
                        cursor: attendance.checkIn ? "not-allowed" : "pointer",
                        transition: "all 0.25s",
                      }}
                      onClick={handlePunchIn}
                      disabled={loading || !!attendance.checkIn}
                    >
                      {(loading && !attendance.checkIn) || locationStatus
                        ? <span className="spinner-border" style={{ width: 18, height: 18, borderWidth: 2 }} />
                        : <LogIn size={20} />
                      }
                      {attendance.checkIn ? "Checked In" : "Punch In"}
                    </button>

                    <button
                      className="btn flex-fill py-3 d-flex align-items-center justify-content-center gap-2 fw-bold hover-lift"
                      style={{
                        borderRadius: "14px",
                        background: (!attendance.checkIn || attendance.checkOut)
                          ? "rgba(239,68,68,0.05)"
                          : "linear-gradient(135deg, rgba(239,68,68,0.25), rgba(220,38,38,0.35))",
                        border: "1.5px solid rgba(239,68,68,0.5)",
                        color: "#f87171",
                        fontSize: "1rem",
                        opacity: (!attendance.checkIn || attendance.checkOut) ? 0.5 : 1,
                        cursor: (!attendance.checkIn || attendance.checkOut) ? "not-allowed" : "pointer",
                        transition: "all 0.25s",
                      }}
                      onClick={handlePunchOut}
                      disabled={loading || !attendance.checkIn || !!attendance.checkOut}
                    >
                      {(loading && attendance.checkIn && !attendance.checkOut)
                        ? <span className="spinner-border" style={{ width: 18, height: 18, borderWidth: 2 }} />
                        : <LogOut size={20} />
                      }
                      {attendance.checkOut ? "Shift Ended" : "Punch Out"}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Error Modal */}
      {showErrorModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center px-3"
          style={{ zIndex: 3000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(16px)" }}
        >
          <div
            className="p-4 text-center rounded-4"
            style={{ maxWidth: "400px", width: "100%", background: darkGlass, border: "1px solid rgba(239,68,68,0.3)", animation: "fadeIn 0.25s ease" }}
          >
            <div className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: 64, height: 64, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }}>
              <AlertCircle size={32} color="#f87171" />
            </div>
            <h5 className="fw-bold text-white mb-2">Notice</h5>
            <p className="mb-4" style={{ color: "#cbd5e1", lineHeight: 1.6, fontSize: "0.95rem" }}>{modalMessage}</p>
            <button
              className="btn w-100 py-2 rounded-3 fw-bold"
              style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171" }}
              onClick={() => { setShowErrorModal(false); setModalMessage(""); }}
            >
              OK, Got It
            </button>
          </div>
        </div>
      )}

      <style>{`
        .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease !important; }
        .hover-lift:not(:disabled):hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.4) !important; }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default AttendancePage;