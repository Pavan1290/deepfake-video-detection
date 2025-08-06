import React, { useState } from "react";

const LinkInput = ({ onLinkSubmit }) => {
  const [link, setLink] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if(link.trim()){
      onLinkSubmit(link.trim());
      setLink("");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ textAlign: "center", marginBottom: "20px" }}>
      <input
        type="text"
        placeholder="Paste Instagram, Facebook, YouTube, or Twitter video link..."
        value={link}
        onChange={(e) => setLink(e.target.value)}
        style={{
          width: "80%",
          maxWidth: "500px",
          padding: "10px",
          borderRadius: "5px",
          border: "1px solid #ccc",
          marginRight: "5px"
        }}
      />
      <button
        type="submit"
        style={{
          padding: "10px 20px",
          borderRadius: "5px",
          border: "none",
          background: "#34c759",
          color: "#fff",
          cursor: "pointer"
        }}
        className="touch-responsive clickable"
      >
        Extract Video
      </button>
    </form>
  );
};

export default LinkInput;
