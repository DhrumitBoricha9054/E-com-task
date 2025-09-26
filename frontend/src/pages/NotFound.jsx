import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "4rem 2rem",
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1 style={{ fontSize: "6rem", margin: "0", color: "#666" }}>404</h1>
      <h2 style={{ color: "#2c3e50", margin: "1rem 0" }}>Page Not Found</h2>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  );
};

export default NotFound;
