import React, { useState, useCallback, useMemo, useEffect } from "react";
import axios from "axios";
import Layout from "./Layout";

function App() {
  const [message, setMessage] = useState("");
  const [prediction, setPrediction] = useState("");
  const [totalFrames, setTotalFrames] = useState(null);
  const [fakeFrames, setFakeFrames] = useState(null);
  const [reasoning, setReasoning] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Memoize style objects
  const contentContainerStyle = useMemo(() => ({
    width: "100%",
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "20px", // 1cm gap between components
    paddingTop: "140px", // Space for fixed header
  }), []);

  const uploadSectionStyle = useMemo(() => ({
    background: isDragging 
      ? "linear-gradient(135deg, #04A7FF, #0D5BC1)" 
      : "linear-gradient(135deg, #0396FF, #0D47A1)",
    padding: "40px",
    borderRadius: "15px",
    boxShadow: isDragging 
      ? "0 15px 30px rgba(3, 150, 255, 0.3)" 
      : "0 10px 20px rgba(3, 150, 255, 0.2)",
    marginTop: 0,
    marginBottom: 0,
    transition: "all 0.3s ease",
    border: `3px dashed ${isDragging ? '#fff' : 'rgba(255, 255, 255, 0.3)'}`,
    transform: isDragging ? "scale(1.02)" : "scale(1)",
    minHeight: "200px",
    cursor: "pointer",
    position: "sticky",
    top: "140px", // Keep upload section visible below header
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  }), [isDragging]);

  // Update input container style for better visibility
  const inputContainerStyle = useMemo(() => ({
    width: "100%",
    textAlign: "center",
    padding: "30px",
    borderRadius: "10px",
    transition: "all 0.3s ease",
    background: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(5px)",
    color: "#fff",
  }), []);

  // Remove unused buttonStyle object
  
  const resultContainerStyle = useMemo(() => ({
    width: "100%",
    textAlign: "center",
    padding: "20px",
    background: "rgba(255, 255, 255, 0.05)",
    borderRadius: "12px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
    maxWidth: "640px",
    margin: "0 auto",
  }), []);

  const videoContainerStyle = useMemo(() => ({
    width: "100%",
    maxWidth: "640px",
    margin: "0 auto",
    padding: "20px",
    background: "rgba(255, 255, 255, 0.05)",
    borderRadius: "12px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
  }), []);

  const videoPreviewStyle = useMemo(() => ({
    width: "100%",
    maxWidth: "640px",
    borderRadius: "12px",
    marginTop: "20px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  }), []);

  // Remove videoStyle variable as it's not being used

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Create preview URL for video
      setPreviewUrl(URL.createObjectURL(selectedFile));
      
      // Automatically prepare for detection
      const formData = new FormData();
      formData.append("file", selectedFile);
      
      // Start detection process
      handleDetection(formData);
    }
  };

  // Cleanup preview URL when component unmounts or new file is selected
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // New function to handle detection process
  const handleDetection = async (formData) => {
    setLoading(true);
    setMessage("⏳ Processing video...");
    setPrediction("");
    setTotalFrames(null);
    setFakeFrames(null);
    setReasoning("");

    try {
      const response = await axios.post("http://127.0.0.1:5000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data && response.data.prediction) {
        const result = response.data;
        setMessage(result.message || "");
        setPrediction(typeof result.prediction === "string" ? result.prediction : result.prediction.prediction);
        setTotalFrames(typeof result.total_frames === "number" ? result.total_frames : result.prediction.total_frames);
        setFakeFrames(typeof result.fake_frames === "number" ? result.fake_frames : result.prediction.fake_frames);
        setReasoning(typeof result.reasoning === "string" ? result.reasoning : result.prediction.reasoning);
      } else {
        setMessage("❌ No prediction received. Please check backend logs.");
      }
    } catch (error) {
      setMessage("❌ Error processing the video. Please try again.");
      console.error("Upload Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Drag and drop handlers
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles[0]) {
      const file = droppedFiles[0];
      if (file.type.startsWith('video/')) {
        // Create preview URL for video
        setPreviewUrl(URL.createObjectURL(file));
        
        const formData = new FormData();
        formData.append("file", file);
        handleDetection(formData);
      } else {
        alert('Please drop a video file!');
      }
    }
  }, []);

  return (
    <Layout>
      <div style={contentContainerStyle}>
        {/* Upload Section */}
        <div 
          style={uploadSectionStyle}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div style={inputContainerStyle}>
            <input 
              type="file" 
              accept="video/*" 
              onChange={handleFileChange}
              style={{ 
                opacity: 0,
                position: "absolute",
                width: "100%",
                height: "100%",
                top: 0,
                left: 0,
                cursor: "pointer"
              }}
              id="fileInput"
            />
            <label htmlFor="fileInput" style={{ cursor: "pointer" }}>
              <h3 style={{ 
                margin: "0 0 15px 0",
                fontSize: "24px",
                color: "#fff"
              }}>
                {isDragging ? "Drop your video here!" : "Drop your video here"}
              </h3>
              <p style={{ 
                margin: 0, 
                opacity: 0.9,
                fontSize: "16px",
                transform: isDragging ? "scale(1.1)" : "scale(1)",
                transition: "transform 0.3s ease"
              }}>
                or click to browse
              </p>
            </label>
          </div>
        </div>

        {/* Video Preview */}
        {previewUrl && (
          <div style={videoContainerStyle}>
            <h3 style={{ marginBottom: "16px", color: "#fff" }}>Video Preview</h3>
            <video 
              controls 
              style={videoPreviewStyle}
              src={previewUrl}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {/* Results Section */}
        {(message || prediction || loading) && (
          <div style={resultContainerStyle}>
            {loading && (
              <div style={{ marginBottom: "20px" }}>
                <p>Processing... Please wait</p>
                {/* Add a loading spinner or animation here if desired */}
              </div>
            )}
            {message && <p style={{ marginBottom: "20px" }}>{message}</p>}
            {prediction && (
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <h2 style={{ 
                  color: prediction.includes("DEEPFAKE") ? "#ff3b30" : "#34c759",
                  marginBottom: "20px",
                }}>
                  {prediction}
                </h2>
                {totalFrames !== null && <p>Total Frames: {totalFrames}</p>}
                {fakeFrames !== null && <p>Fake Frames: {fakeFrames}</p>}
                {reasoning && <p style={{ marginTop: "20px" }}>{reasoning}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default App;
