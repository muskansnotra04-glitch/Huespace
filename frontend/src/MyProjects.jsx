
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "./api";
import "./Dashboard.css";

function MyProjects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/projects`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load projects.");
        }

        setProjects(data.projects || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [navigate]);

  const handleDelete = async (projectId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(projectId);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete project.");
      }

      setProjects((previousProjects) =>
        previousProjects.filter(
          (project) => project._id !== projectId
        )
      );

      alert("Project deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "User";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          huespace<span>.</span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link">
            <span>⌂</span> Dashboard
          </Link>

          <Link to="/projects" className="sidebar-link active">
            <span>▧</span> My Projects
          </Link>

          <Link to="/dashboard" className="sidebar-link">
            <span>＋</span> Upload Room
          </Link>

          <div className="sidebar-link">
            <span>♡</span> Saved Designs
          </div>

          <p className="sidebar-label sidebar-second-label">
            DISCOVER
          </p>

          <div className="sidebar-link">
            <span>◉</span> Colour Library
          </div>

          <div className="sidebar-link">
            <span>✧</span> Inspiration
          </div>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="user-info">
              <strong>{user?.name || "User"}</strong>
              <span>Home Designer</span>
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
              YOUR CREATIVE COLLECTION
            </span>
            <p>Your ideas, all in one place.</p>
          </div>

          <div className="topbar-avatar">
            {firstName.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="dashboard-welcome">
          <div className="welcome-copy">
            <span className="welcome-tag">
              YOUR PERSONAL COLLECTION
            </span>

            <h1>
              My Projects<span>.</span>
            </h1>

            <p>
              Hello {firstName}, revisit the spaces you've started
              imagining and designing.
            </p>

            <Link to="/dashboard" className="upload-button">
              + Create New Project
            </Link>
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle"></div>
            <span>CREATE</span>
            <strong>something lovely.</strong>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                YOUR SAVED WORK
              </span>
              <h2>All your room projects</h2>
            </div>

            <span className="section-note">
              {projects.length} projects saved
            </span>
          </div>

          {loading ? (
            <p>Loading your projects...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : projects.length === 0 ? (
            <div className="upload-empty">
              <div className="upload-icon">▧</div>

              <h3>No projects yet</h3>

              <p>
                Your uploaded room photos will appear here.
                Start by creating your first project.
              </p>

              <Link
                to="/dashboard"
                className="upload-outline-button"
              >
                Upload a room photo
              </Link>
            </div>
          ) : (
            <div className="inspiration-grid">
              {projects.map((project) => (
                <article
                  className="inspiration-card"
                  key={project._id}
                >
                  <img
                    src={`${API_URL}${project.image}`}
                    alt={project.title}
                  />

                  <div className="inspiration-card-content">
                    <span>
                      {new Date(
                        project.createdAt
                      ).toLocaleDateString()}
                    </span>

                    <h3>{project.title}</h3>

                    <Link
                      to={`/wall-selection?projectId=${project._id}`}
                      className="upload-outline-button"
                      style={{
                        display: "inline-block",
                        textDecoration: "none",
                        marginTop: "10px",
                      }}
                    >
                      Edit Room →
                    </Link>

                    <p>
                      Status: {project.status}
                    </p>

                    <button
                      onClick={() => handleDelete(project._id)}
                      disabled={deletingId === project._id}
                      style={{
                        marginTop: "12px",
                        padding: "9px 18px",
                        background: "#8B3A3A",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        opacity:
                          deletingId === project._id ? 0.6 : 1,
                      }}
                    >
                      {deletingId === project._id
                        ? "Deleting..."
                        : "Delete Project"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          Made with care, for spaces that feel like you. <span>♥</span>
        </footer>
      </main>
    </div>
  );
}

export default MyProjects;
