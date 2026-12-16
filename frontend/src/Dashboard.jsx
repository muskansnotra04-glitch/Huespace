
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  // Scroll to the selected dashboard section
  useEffect(() => {
    if (location.pathname === "/dashboard" && location.hash) {
      const sectionId = location.hash.substring(1);

      const timer = setTimeout(() => {
        const section = document.getElementById(sectionId);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      return;
    }

    setSelectedFile(file);
    setSelectedImage(URL.createObjectURL(file));
    setUploadMessage("");
    setUploadError("");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Please select a room photo first.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setUploadError("Please login again to upload your photo.");
      return;
    }

    try {
      setUploading(true);
      setUploadMessage("");
      setUploadError("");

      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("title", "My Room Design");

      const response = await fetch(
        "http://localhost:5000/api/projects/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Photo upload failed.");
      }

      setUploadMessage("Your room photo has been saved successfully!");
      setSelectedFile(null);
      setSelectedImage(null);

      const fileInput = document.getElementById("room-upload");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      setUploadError(error.message || "Something went wrong.");
    } finally {
      setUploading(false);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          huespace<span>.</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">
            <span>⌂</span> Dashboard
          </Link>

          <Link to="/projects" className="sidebar-link">
            <span>▧</span> My Projects
          </Link>

          <Link to="/dashboard#upload-section" className="sidebar-link">
            <span>＋</span> Upload Room
          </Link>

          <Link to="/projects" className="sidebar-link">
            <span>♡</span> Saved Designs
          </Link>

          <p className="sidebar-label sidebar-second-label">
            DISCOVER
          </p>

          <Link to="/colors" className="sidebar-link">
            <span>◉</span> Colour Library
          </Link>

          <Link
            to="/dashboard#inspiration-section"
            className="sidebar-link"
          >
            <span>✧</span> Inspiration
          </Link>

          {user?.role === "admin" && (
            <Link to="/admin" className="sidebar-link">
              <span>⚙</span> Admin Panel
            </Link>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="user-info">
              <strong>{user?.name || "User"}</strong>
              <span>
                {user?.role === "admin"
                  ? "Administrator"
                  : "Home Designer"}
              </span>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            ↗ Sign Out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-date">
              YOUR PERSONAL DESIGN SPACE
            </span>
            <p>Make yourself at home.</p>
          </div>

          <div className="topbar-avatar">
            {firstName.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="dashboard-welcome">
          <div className="welcome-copy">
            <span className="welcome-tag">
              A FRESH CANVAS AWAITS
            </span>

            <h1>
              Hello, {firstName}<span>.</span>
            </h1>

            <p>
              Every beautiful space begins with an idea.
              Let's bring your vision to life.
            </p>

            <label htmlFor="room-upload" className="upload-button">
              + Upload your room photo
            </label>

            <input
              id="room-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle"></div>
            <span>DESIGN</span>
            <strong>your space.</strong>
          </div>
        </section>

        <section
          className="dashboard-section upload-section"
          id="upload-section"
        >
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                LET'S GET CREATIVE
              </span>
              <h2>Your design studio</h2>
            </div>
          </div>

          <div className="upload-workspace">
            {selectedImage ? (
              <div className="selected-image-preview">
                <img src={selectedImage} alt="Selected room preview" />

                <div className="preview-overlay">
                  <strong>Your room is ready!</strong>
                  <span>Photo selected successfully.</span>
                  <label htmlFor="room-upload">
                    Choose another photo
                  </label>
                </div>
              </div>
            ) : (
              <div className="upload-empty">
                <div className="upload-icon">↑</div>

                <h3>Start with your own space</h3>

                <p>
                  Upload a photo of your room and imagine it in a whole
                  new colour.
                </p>

                <label
                  htmlFor="room-upload"
                  className="upload-outline-button"
                >
                  Choose a room photo
                </label>

                <span>JPG, PNG or WEBP images</span>
              </div>
            )}
          </div>

          {selectedFile && (
            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading}
              style={{
                marginTop: "20px",
                border: "none",
                cursor: "pointer",
              }}
            >
              {uploading ? "Uploading..." : "Save Room Photo"}
            </button>
          )}

          {uploadMessage && (
            <p style={{ color: "green", marginTop: "15px" }}>
              {uploadMessage}
            </p>
          )}

          {uploadError && (
            <p style={{ color: "red", marginTop: "15px" }}>
              {uploadError}
            </p>
          )}
        </section>

        <section
          className="dashboard-section"
          id="inspiration-section"
        >
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                A LITTLE INSPIRATION
              </span>
              <h2>Find your kind of beautiful</h2>
            </div>

            <span className="section-note">
              Ideas to get you started
            </span>
          </div>

          <div className="inspiration-grid">
            <article className="inspiration-card">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700"
                alt="Warm neutral living room"
              />

              <div className="inspiration-card-content">
                <span>01 · CALM & COMFORTING</span>
                <h3>Quiet Neutrals</h3>
                <p>Soft tones, slower mornings.</p>
              </div>
            </article>

            <article className="inspiration-card">
              <img
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700"
                alt="Elegant green interior"
              />

              <div className="inspiration-card-content">
                <span>02 · NATURAL & FRESH</span>
                <h3>Earthy Living</h3>
                <p>Bring the outdoors in.</p>
              </div>
            </article>

            <article className="inspiration-card">
              <img
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=700"
                alt="Elegant modern interior"
              />

              <div className="inspiration-card-content">
                <span>03 · TIMELESS & ELEGANT</span>
                <h3>Modern Classic</h3>
                <p>Beauty in every detail.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="dashboard-section palette-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                COLOUR OF THE MOMENT
              </span>
              <h2>Colours that feel like home</h2>
            </div>
          </div>

          <div className="colour-palette">
            <div className="colour-item">
              <div
                className="colour-swatch"
                style={{ background: "#D8C8AE" }}
              ></div>
              <strong>Soft Sand</strong>
              <span>#D8C8AE</span>
            </div>

            <div className="colour-item">
              <div
                className="colour-swatch"
                style={{ background: "#A9B49A" }}
              ></div>
              <strong>Sage Leaf</strong>
              <span>#A9B49A</span>
            </div>

            <div className="colour-item">
              <div
                className="colour-swatch"
                style={{ background: "#B7A39A" }}
              ></div>
              <strong>Dusty Rose</strong>
              <span>#B7A39A</span>
            </div>

            <div className="colour-item">
              <div
                className="colour-swatch"
                style={{ background: "#7C8874" }}
              ></div>
              <strong>Olive Mist</strong>
              <span>#7C8874</span>
            </div>

            <div className="colour-item">
              <div
                className="colour-swatch"
                style={{ background: "#E9DCC8" }}
              ></div>
              <strong>Warm Ivory</strong>
              <span>#E9DCC8</span>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          Made with care, for spaces that feel like you. <span>♥</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
