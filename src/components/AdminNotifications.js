import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "./Navbar";
import { User, Users, Send, Search, CheckCircle, AlertCircle, Loader } from "lucide-react";
import { API_BASE_URL } from "../config";

const AdminNotifications = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedEmployees, setSelectedEmployees] = useState([]); // List of employee_ids
    const [broadcast, setBroadcast] = useState(false);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [notificationType, setNotificationType] = useState("info");
    const [status, setStatus] = useState({ type: "", text: "" });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        const token = localStorage.getItem("token");
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employees/`, {
                headers: { "Authorization": `Token ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setEmployees(data);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!title.trim() || !message.trim()) {
            setStatus({ type: "danger", text: "Title and message are required." });
            return;
        }
        if (!broadcast && selectedEmployees.length === 0) {
            setStatus({ type: "danger", text: "Please select at least one recipient or choose broadcast." });
            return;
        }

        setSending(true);
        setStatus({ type: "", text: "" });

        const token = localStorage.getItem("token");
        const payload = {
            title,
            message,
            notification_type: notificationType,
            recipient_ids: broadcast ? ["all"] : selectedEmployees
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/notifications/send/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Token ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                setStatus({ type: "success", text: "Notification sent successfully!" });
                setTitle("");
                setMessage("");
                setNotificationType("info");
                setSelectedEmployees([]);
                setBroadcast(false);
            } else {
                const errorData = await response.json();
                setStatus({ type: "danger", text: errorData.error || "Failed to send notification." });
            }
        } catch (error) {
            console.error("Error sending notification:", error);
            setStatus({ type: "danger", text: "An error occurred while sending." });
        } finally {
            setSending(false);
        }
    };

    const toggleEmployeeSelection = (id) => {
        if (selectedEmployees.includes(id)) {
            setSelectedEmployees(selectedEmployees.filter(empId => empId !== id));
        } else {
            setSelectedEmployees([...selectedEmployees, id]);
        }
    };

    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div
            className="d-flex flex-column min-vh-100"
            style={{
                background: "linear-gradient(135deg, #8db7b3, #7dd7d7)",
                fontFamily: "'Poppins', sans-serif",
            }}
        >
            <Navbar links={[{ name: "Dashboard", path: "/dashboard" }]} />

            <div className="container py-5">
                <div className="row g-4">
                    {/* Send Notification Form */}
                    <div className="col-lg-6">
                        <div className="card border-0 shadow-lg" style={{ borderRadius: "20px", background: "rgba(255, 255, 255, 0.95)" }}>
                            <div className="card-header bg-white border-0 py-4 px-4 d-flex align-items-center gap-3">
                                <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                                    <Send className="text-primary" size={28} />
                                </div>
                                <h4 className="fw-bold mb-0">Send Notification</h4>
                            </div>
                            <div className="card-body p-4">
                                {status.text && (
                                    <div className={`alert alert-${status.type} d-flex align-items-center gap-2`} role="alert">
                                        {status.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        {status.text}
                                    </div>
                                )}
                                
                                <form onSubmit={handleSend}>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold small text-muted text-uppercase">Title</label>
                                        <input 
                                            type="text" 
                                            className="form-control form-control-lg border-0 bg-light" 
                                            placeholder="Enter title"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            style={{ borderRadius: "12px" }}
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-bold small text-muted text-uppercase">Message</label>
                                        <textarea 
                                            className="form-control border-0 bg-light" 
                                            rows="4" 
                                            placeholder="Enter message"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            style={{ borderRadius: "12px" }}
                                        ></textarea>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-bold small text-muted text-uppercase">Notification Type</label>
                                        <select 
                                            className="form-select form-select-lg border-0 bg-light"
                                            value={notificationType}
                                            onChange={(e) => setNotificationType(e.target.value)}
                                            style={{ borderRadius: "12px" }}
                                        >
                                            <option value="info">Info</option>
                                            <option value="success">Success</option>
                                            <option value="warning">Warning</option>
                                            <option value="danger">Danger</option>
                                        </select>
                                    </div>

                                    <div className="mb-4">
                                        <div className="form-check form-switch p-0 d-flex align-items-center gap-3">
                                            <input 
                                                className="form-check-input ms-0" 
                                                type="checkbox" 
                                                id="broadcastSwitch" 
                                                checked={broadcast}
                                                onChange={() => setBroadcast(!broadcast)}
                                                style={{ width: "3em", height: "1.5em", cursor: "pointer" }}
                                            />
                                            <label className="form-check-label fw-bold text-muted" htmlFor="broadcastSwitch">
                                                Broadcast to all users
                                            </label>
                                        </div>
                                    </div>

                                    {!broadcast && (
                                        <div className="mb-4">
                                            <p className="small text-muted mb-2">
                                                Selected: <span className="fw-bold text-primary">{selectedEmployees.length} recipients</span>
                                            </p>
                                        </div>
                                    )}

                                    <button 
                                        type="submit" 
                                        className="btn btn-primary btn-lg w-100 d-flex align-items-center justify-content-center gap-2"
                                        disabled={sending}
                                        style={{ borderRadius: "12px", background: "linear-gradient(135deg, #007bff, #0056b3)", border: "none" }}
                                    >
                                        {sending ? <Loader className="spin" size={20} /> : <Send size={20} />}
                                        {sending ? "Sending..." : "Send Notification"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Employee Selector */}
                    <div className="col-lg-6">
                        <div className="card border-0 shadow-lg h-100" style={{ borderRadius: "20px", background: "rgba(255, 255, 255, 0.95)" }}>
                            <div className="card-header bg-white border-0 py-4 px-4">
                                <h5 className="fw-bold mb-3">Recipients List</h5>
                                <div className="position-relative">
                                    <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
                                    <input 
                                        type="text" 
                                        className="form-control border-0 bg-light ps-5" 
                                        placeholder="Search by Name or agnum (Employee ID)..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ borderRadius: "12px" }}
                                    />
                                </div>
                            </div>
                            <div className="card-body p-0 overflow-auto" style={{ maxHeight: "500px" }}>
                                {loading ? (
                                    <div className="text-center py-5">Loading employees...</div>
                                ) : filteredEmployees.length > 0 ? (
                                    <div className="list-group list-group-flush">
                                        {filteredEmployees.map((emp) => (
                                            <div 
                                                key={emp.employeeId} 
                                                className={`list-group-item list-group-item-action border-0 px-4 py-3 d-flex align-items-center justify-content-between ${broadcast ? "opacity-50" : ""}`}
                                                style={{ transition: "all 0.2s" }}
                                                onClick={() => !broadcast && toggleEmployeeSelection(emp.employeeId)}
                                            >
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-light p-2 rounded-circle">
                                                        <User size={20} className="text-muted" />
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold mb-0">{emp.name}</h6>
                                                        <small className="text-muted">agnum: <span className="text-primary">{emp.employeeId}</span></small>
                                                    </div>
                                                </div>
                                                {!broadcast && (
                                                    <div className={`rounded-circle border d-flex align-items-center justify-content-center`} style={{ width: "24px", height: "24px", borderColor: selectedEmployees.includes(emp.employeeId) ? "#007bff" : "#dee2e6", background: selectedEmployees.includes(emp.employeeId) ? "#007bff" : "transparent" }}>
                                                        {selectedEmployees.includes(emp.employeeId) && <CheckCircle className="text-white" size={14} />}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-5">
                                        <Users className="text-muted mb-3 opacity-25" size={60} />
                                        <p className="text-muted">No employees found.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                .spin {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .list-group-item:hover {
                    background-color: #f8f9fa !important;
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

export default AdminNotifications;
