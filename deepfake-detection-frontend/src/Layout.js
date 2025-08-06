import React, { useState, useEffect } from "react";
import { FaSun, FaMoon } from "react-icons/fa";

const Layout = ({ children }) => {
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  // Memoize styles that do not depend on render variables
  const containerStyle = {
    position: "relative",
    minHeight: "100vh",
    width: "100vw",
    background: theme === "light" ? "#f2f2f2" : "#1c1c1c",
    color: theme === "light" ? "#333" : "#f2f2f2",
    transition: "background 0.3s, color 0.3s",
    overflowX: "hidden",
    margin: 0,
    padding: 0,
  };

  const headerStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    background: "linear-gradient(90deg, #ff8a00, #e52e71, #ff8a00)",
    backgroundSize: "200% 100%",
    animation: "gradientFlow 10s ease infinite",
    height: "120px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    color: "#fff",
    fontWeight: "bold",
    zIndex: 1000,
    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
    transition: "all 0.3s ease",
  };

  const themeIconContainer = {
    position: "absolute",
    left: "20px",
    cursor: "pointer",
    background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.2))",
    padding: "10px",
    borderRadius: "50%",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    WebkitTapHighlightColor: "transparent",
  };

  const mainStyle = {
    paddingTop: "120px",
    width: "100%",
    minHeight: "calc(100vh - 120px)",
    margin: 0,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
  };

  const contentWrapper = {
    width: "100%",
    maxWidth: "1200px",
    padding: "20px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    position: "relative",
  };

  // Inject styles once using useEffect
  useEffect(() => {
    const styles = document.createElement('style');
    styles.textContent = `
      @keyframes gradientFlow {
        0% { background-position: 0% 50% }
        50% { background-position: 100% 50% }
        100% { background-position: 0% 50% }
      }
      .header-title {
        background: linear-gradient(90deg, #fff, #f0f0f0, #fff);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: titleGradient 5s ease infinite;
        background-size: 200% 100%;
      }
      @keyframes titleGradient {
        0% { background-position: 0% 50% }
        50% { background-position: 100% 50% }
        100% { background-position: 0% 50% }
      }
      .theme-toggle {
        transition: transform 0.2s ease !important;
      }
      .theme-toggle:active {
        transform: scale(0.9) !important;
      }
    `;
    document.head.appendChild(styles);
    return () => document.head.removeChild(styles);
  }, []);

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div
          style={themeIconContainer}
          onClick={toggleTheme}
          className="theme-toggle clickable"
        >
          {theme === "light" ? <FaMoon size={36} color="#fff" /> : <FaSun size={36} color="#fff" />}
        </div>
        <h1 className="header-title" style={{ margin: 0 }}>Deep Fake Detection</h1>
      </header>
      <main style={mainStyle}>
        <div style={contentWrapper}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default React.memo(Layout);
