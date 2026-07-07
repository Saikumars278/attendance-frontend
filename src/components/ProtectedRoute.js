import React from "react";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute component - redirects users to login if they are not authenticated.
 * @param {children} React nodes to be rendered if authenticated.
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  // If no token is found, redirect to the login page (root path)
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If a token exists, render the protected content
  return children;
};

export default ProtectedRoute;
