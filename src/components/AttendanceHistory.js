import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { API_BASE_URL } from "../config";

/* ── Pulse Skeleton Components ── */
const PulseBar = ({ width = "100%", height = "18px", radius = "8px", mb = "10px" }) => (
  <div style={{
    width, height, borderRadius: radius, marginBottom: mb,
    background: "linear-gradient(90deg, rgba(52,211,153,0.05) 25%, rgba(52,211,153,0.15) 50%, rgba(52,211,153,0.05) 75%)",
    backgroundSize: "200% 100%",
    animation: "pulseShimmer 1.5s infinite ease-in-out"
  }} />
);

const PulseTableRow = () => (
  <tr>
    {[40, 20, 20, 15, 25].map((w, i) => (
      <td key={i} style={{ padding: "14px 12px", borderBottom: "1px solid rgba(52, 211, 153, 0.1)" }}>
        <PulseBar width={`${w}%`} height="14px" mb="0" radius="6px" />
      </td>
    ))}
  </tr>
);

const PulseCard = () => (
  <div className="card border-0 shadow-sm mb-3 rounded-4" style={{ background: "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)", border: "1px solid rgba(52, 211, 153, 0.15)", overflow: "hidden" }}>
    <div className="card-body p-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <PulseBar width="40%" height="16px" mb="0" />
        <PulseBar width="20%" height="24px" radius="20px" mb="0" />
      </div>
      <div className="d-flex justify-content-between p-2 rounded-3 mb-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="text-center w-50 border-end px-2" style={{ borderColor: "rgba(255,255,255,0.05) !important" }}>
          <PulseBar width="60%" height="12px" mb="6px" />
          <PulseBar width="80%" height="16px" mb="0" />
        </div>
        <div className="text-center w-50 px-2">
          <PulseBar width="60%" height="12px" mb="6px" />
          <PulseBar width="80%" height="16px" mb="0" />
        </div>
      </div>
      <PulseBar width="90%" height="14px" mb="0" />
    </div>
  </div>
);

const AttendanceHistory = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [summary, setSummary] = useState({ present: 0, late: 0, absent: 0, wfh: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const dark = "#0f172a"; // slate-900
  const emerald = "#34d399";
  const darkGlass = "linear-gradient(135deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%)";

  // Fetch attendance for selected month
  const fetchAttendance = async (month) => {
    if (!month) return;
    setLoading(true);
    setError("");
    setAttendanceData([]);
    setSummary({ present: 0, late: 0, absent: 0, wfh: 0 });

    try {
      const url = `${API_BASE_URL}/api/attendance/history/?month=${month}`;
      const res = await fetch(url, {
        headers: { Authorization: `Token ${token}` },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch attendance");
      }

      const data = await res.json();
      setAttendanceData(data);

      // Update summary
      let present = 0, late = 0, absent = 0, wfh = 0;
      data.forEach((record) => {
        if (record.status === "Present") present++;
        else if (record.status === "Late") late++;
        else if (record.status === "Absent") absent++;
        else if (record.status === "WFH") wfh++;
      });
      setSummary({ present, late, absent, wfh });
    } catch (err) {
      console.error(err);
      setError("No records found for this month.");
    } finally {
      setLoading(false);
    }
  };

  const summaryCards = [
    { key: "present", label: "Days Present", color: "#4ade80", bg: "rgba(74, 222, 128, 0.1)" },
    { key: "late",    label: "Days Late",    color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)" },
    { key: "wfh",     label: "WFH Days",     color: "#38bdf8", bg: "rgba(56, 189, 248, 0.1)" },
    { key: "absent",  label: "Days Absent",  color: "#f87171", bg: "rgba(248, 113, 113, 0.1)" },
  ];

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

        {/* HEADER */}
        <div style={{ textAlign: "center", padding: "25px 15px" }}>
          <h1 style={{ margin: 0, fontSize: "clamp(22px,3vw,32px)", fontWeight: "800", color: "#fff", letterSpacing: "-0.5px" }}>
            <span style={{ color: emerald }}>📅</span> Attendance Monthly Report
          </h1>

          <div style={{ marginTop: "20px", display: "inline-flex", alignItems: "center", gap: "10px", background: "rgba(255,255,255,0.03)", padding: "10px 20px", borderRadius: "15px", border: "1px solid rgba(52,211,153,0.15)", backdropFilter: "blur(10px)" }}>
            <label style={{ fontWeight: 600, color: "#94a3b8", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>Select Month:</label>
            <input
              type="month"
              style={{
                padding: "8px 14px",
                border: "1px solid rgba(52,211,153,0.3)",
                borderRadius: "10px",
                background: "rgba(15,23,42,0.8)",
                color: emerald,
                fontFamily: "'Inter', sans-serif",
                fontWeight: "600",
                outline: "none"
              }}
              onChange={(e) => fetchAttendance(e.target.value)}
            />
          </div>
        </div>

        {/* MAIN WRAPPER */}
        <div style={{ padding: "15px", maxWidth: "1200px", margin: "auto", width: "100%" }}>

          {/* SUMMARY CARDS */}
          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "30px" }}>
            {summaryCards.map((item, idx) => (
              <div key={idx} style={{
                flex: "1 1 200px",
                padding: "20px",
                borderRadius: "20px",
                background: darkGlass,
                border: "1px solid rgba(52,211,153,0.15)",
                backdropFilter: "blur(15px)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                textAlign: "center",
                transition: "transform 0.3s",
              }}>
                {loading ? (
                  <>
                    <PulseBar width="50%" height="44px" radius="10px" mb="10px" />
                    <PulseBar width="70%" height="16px" radius="8px" mb="0" />
                  </>
                ) : (
                  <>
                    <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", border: `1px solid ${item.bg.replace('0.1', '0.3')}` }}>
                      <h2 style={{ margin: 0, color: item.color, fontWeight: "800" }}>{summary[item.key]}</h2>
                    </div>
                    <p style={{ margin: 0, fontWeight: "600", color: "#94a3b8", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px" }}>{item.label}</p>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* ERROR HANDLING */}
          {error && (
            <div style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px dashed rgba(239,68,68,0.4)",
              color: "#fca5a5",
              padding: "14px 20px",
              borderRadius: "14px",
              fontWeight: "600",
              fontSize: "0.9rem",
              marginBottom: "25px",
              textAlign: "center",
              backdropFilter: "blur(5px)"
            }}>
              {error}
            </div>
          )}

          {/* TABLE CONTAINER */}
          <div style={{
            background: darkGlass,
            borderRadius: "24px",
            padding: "20px",
            border: "1px solid rgba(52,211,153,0.15)",
            backdropFilter: "blur(15px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(52,211,153,0.05) inset",
            marginBottom: "30px"
          }}>
            <h3 style={{ marginBottom: "20px", textAlign: "center", fontWeight: "700", color: "#fff", fontSize: "1.3rem" }}>
              <span style={{ color: emerald }}>📊</span> Monthly Breakdown
            </h3>

            {/* Desktop View */}
            <div className="table-responsive d-none d-md-block">
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
                <thead>
                  <tr style={{ background: "rgba(52,211,153,0.08)", borderBottom: "1px solid rgba(52,211,153,0.2)" }}>
                    {["Date", "Check-In", "Check-Out", "Status", "Work Mode", "Remarks"].map((h, i) => (
                      <th key={i} style={{ padding: "16px 14px", fontWeight: "700", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "1px", color: emerald }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => <PulseTableRow key={i} />)
                  ) : attendanceData.length > 0 ? (
                    attendanceData.map((record, index) => (
                      <tr key={index} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", transition: "background 0.2s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <td style={{ padding: "14px", fontWeight: "600", color: "#e2e8f0" }}>{record.date}</td>
                        <td style={{ padding: "14px", textAlign: "center", color: "#4ade80", fontWeight: "700" }}>{record.check_in || "--"}</td>
                        <td style={{ padding: "14px", textAlign: "center", color: "#f87171", fontWeight: "700" }}>{record.check_out || "--"}</td>
                        <td style={{ padding: "14px", textAlign: "center" }}>
                          {record.status === "Present" && <span style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>Present</span>}
                          {record.status === "Late"    && <span style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#fbd38d", padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>Late</span>}
                          {record.status === "WFH"     && <span style={{ background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.3)", color: "#38bdf8", padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>WFH</span>}
                          {record.status === "Absent"  && <span style={{ background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.3)", color: "#fca5a5", padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>Absent</span>}
                        </td>
                        <td style={{ padding: "14px", textAlign: "center" }}>
                          <span style={{ fontSize: "12px", fontWeight: "600", padding: "4px 10px", borderRadius: "8px", background: "rgba(255,255,255,0.05)", color: record.work_mode === 'WFH' ? '#38bdf8' : '#cbd5e1' }}>
                            {record.work_mode === 'WFH' ? '🏠 WFH' : '🏢 Office'}
                          </span>
                        </td>
                        <td style={{ padding: "14px", color: "#94a3b8", fontSize: "0.9rem" }}>{record.remarks || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ padding: "50px", textAlign: "center", color: "#94a3b8", fontWeight: "600" }}>
                        Select a month above to view your attendance records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="d-block d-md-none">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <PulseCard key={i} />)
              ) : attendanceData.length > 0 ? (
                attendanceData.map((record, index) => (
                  <div key={index} className="card border-0 mb-3 rounded-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08) !important", overflow: "hidden" }}>
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: "1px dashed rgba(255,255,255,0.1)" }}>
                        <span className="fw-bold text-white fs-6" style={{ fontFamily: "monospace" }}>{record.date}</span>
                        <span>
                          {record.status === "Present" && <span style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "700" }}>Present</span>}
                          {record.status === "Late"    && <span style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#fbd38d", padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "700" }}>Late</span>}
                          {record.status === "WFH"     && <span style={{ background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.3)", color: "#38bdf8", padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "700" }}>WFH</span>}
                          {record.status === "Absent"  && <span style={{ background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.3)", color: "#fca5a5", padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "700" }}>Absent</span>}
                        </span>
                      </div>

                      <div className="d-flex justify-content-between mb-3 gap-2">
                        <div className="text-center w-50 p-2 rounded-3" style={{ background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.2)" }}>
                          <div className="small mb-1" style={{ fontSize: "10px", textTransform: "uppercase", color: "#94a3b8", letterSpacing: "1px" }}>Check-In</div>
                          <div className="fw-bold" style={{ color: "#4ade80" }}>{record.check_in || "--"}</div>
                        </div>
                        <div className="text-center w-50 p-2 rounded-3" style={{ background: "rgba(248,113,113,0.05)", border: "1px solid rgba(248,113,113,0.2)" }}>
                          <div className="small mb-1" style={{ fontSize: "10px", textTransform: "uppercase", color: "#94a3b8", letterSpacing: "1px" }}>Check-Out</div>
                          <div className="fw-bold" style={{ color: "#f87171" }}>{record.check_out || "--"}</div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center p-2 rounded-3 mb-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div className="small fw-bold px-1" style={{ color: "#94a3b8", fontSize: "12px" }}>Work Mode:</div>
                        <div className="small fw-bold" style={{ color: record.work_mode === 'WFH' ? '#38bdf8' : '#cbd5e1', fontSize: "12px" }}>
                          {record.work_mode === 'WFH' ? '🏠 WFH' : '🏢 Office'}
                        </div>
                      </div>

                      <div className="small px-2 py-2 rounded-3 mt-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <span className="fw-semibold me-2 d-inline-block" style={{ color: "#94a3b8", fontSize: "12px" }}>Remarks:</span>
                        <span style={{ color: "#e2e8f0", wordBreak: "break-word", fontSize: "12px" }}>{record.remarks || "-"}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: "30px", textAlign: "center", color: "#94a3b8", background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: "16px", fontWeight: "600" }}>
                  Select a month above to view your attendance records.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PULSE ANIMATION KEYFRAMES */}
      <style>{`
        @keyframes pulseShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
};

export default AttendanceHistory;