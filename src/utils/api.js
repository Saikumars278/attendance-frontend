import { API_BASE_URL } from "../config";

/**
 * Enhanced fetch wrapper that handles token injection and 401/403 auto-logout.
 */
export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  // Prepare headers
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { error: `Server returned an invalid response (${response.status}).`, detail: text };
    }

    if (!response.ok) {
      const errorMsg = data.error || data.detail;
      
      // If session is invalid or expired (401/403), auto-logout
      if (response.status === 401 || (response.status === 403 && !endpoint.includes('/login/'))) {
        // If it's a 403 "Blocked" error, don't auto-logout, just let it throw to show the modal
        if (response.status === 403 && errorMsg && errorMsg.toLowerCase().includes("blocked")) {
           throw new Error(errorMsg);
        }

        if (errorMsg === "Invalid session token" || errorMsg === "Session has expired" || response.status === 401 || response.status === 403) {
          handleLogout();
          throw new Error("Session expired");
        }
      }
      throw new Error(errorMsg || "Request failed");
    }

    return data;
  } catch (error) {
    console.error("API Request Error:", error);
    throw error;
  }
};

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  // Redirect to login page
  window.location.href = "/";
};
