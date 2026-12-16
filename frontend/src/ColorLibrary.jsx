
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function ColorLibrary() {
  const [colors, setColors] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedColor, setSelectedColor] = useState(null);
  const [loadingRooms, setLoadingRooms] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchColors = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/colors",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load colors");
        }

        setColors(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchColors();
  }, []);

  const handleTryColor = async (color) => {
    setSelectedColor(color);
    setLoadingRooms(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/projects",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your rooms");
      }

      setProjects(Array.isArray(data) ? data : data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleSelectRoom = (project) => {
    navigate(
      `/wall-selection?projectId=${project._id}&color=${encodeURIComponent(
        selectedColor.hex
      )}`
    );
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f5ef",
        padding: "40px 6%",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <Link
        to="/dashboard"
        style={{
          color: "#315b4c",
          textDecoration: "none",
          fontWeight: "bold",
        }}
      >
        ← Back to Dashboard
      </Link>

      <div style={{ marginTop: "35px" }}>
        <p
          style={{
            color: "#8b967f",
            letterSpacing: "3px",
            fontSize: "12px",
          }}
        >
          HUESPACE COLOUR STUDIO
        </p>

        <h1
          style={{
            color: "#244b3d",
            fontFamily: "Georgia, serif",
            fontSize: "42px",
            margin: "10px 0",
          }}
        >
          Find Your Perfect Shade
        </h1>

        <p style={{ color: "#777", fontSize: "15px" }}>
          Explore beautiful colours for your dream space.
        </p>
      </div>

      {loading && <p>Loading colours...</p>}

      {error && (
        <p style={{ color: "red", marginTop: "20px" }}>
          {error}
        </p>
      )}

      {!loading && !error && colors.length === 0 && (
        <p style={{ marginTop: "35px", color: "#777" }}>
          No colours available yet.
        </p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          gap: "22px",
          marginTop: "35px",
        }}
      >
        {colors.map((color) => (
          <div
            key={color._id}
            style={{
              background: "white",
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                height: "155px",
                backgroundColor: color.hex,
              }}
            />

            <div style={{ padding: "17px" }}>
              <h3
                style={{
                  color: "#244b3d",
                  margin: "0 0 8px",
                }}
              >
                {color.name}
              </h3>

              <p
                style={{
                  color: "#888",
                  margin: "0 0 6px",
                  fontSize: "13px",
                }}
              >
                {color.category}
              </p>

              <p
                style={{
                  color: "#777",
                  margin: "0 0 15px",
                  fontSize: "13px",
                }}
              >
                {color.hex}
              </p>

              <button
                onClick={() => handleTryColor(color)}
                style={{
                  width: "100%",
                  padding: "11px",
                  background: "#315b4c",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Try in My Room →
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedColor && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "18px",
              padding: "25px",
              width: "100%",
              maxWidth: "650px",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
          >
            <button
              onClick={() => setSelectedColor(null)}
              style={{
                float: "right",
                border: "none",
                background: "transparent",
                fontSize: "22px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h2 style={{ color: "#244b3d" }}>
              Choose Your Room
            </h2>

            <p style={{ color: "#777" }}>
              Selected shade: <strong>{selectedColor.name}</strong>
            </p>

            <div
              style={{
                width: "55px",
                height: "35px",
                background: selectedColor.hex,
                borderRadius: "7px",
                marginBottom: "20px",
              }}
            />

            {loadingRooms && <p>Loading your rooms...</p>}

            {!loadingRooms && projects.length === 0 && (
              <div>
                <p style={{ color: "#777" }}>
                  You haven't uploaded any room photos yet.
                </p>
                <Link
                  to="/dashboard"
                  style={{
                    color: "#315b4c",
                    fontWeight: "bold",
                  }}
                >
                  Upload a Room Photo →
                </Link>
              </div>
            )}

            {!loadingRooms && projects.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(150px, 1fr))",
                  gap: "15px",
                }}
              >
                {projects.map((project) => (
                  <div
                    key={project._id}
                    style={{
                      border: "1px solid #eee",
                      borderRadius: "12px",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={`http://localhost:5000${project.image}`}
                      alt={project.title}
                      style={{
                        width: "100%",
                        height: "125px",
                        objectFit: "cover",
                      }}
                    />

                    <div style={{ padding: "10px" }}>
                      <p
                        style={{
                          color: "#244b3d",
                          fontWeight: "bold",
                          fontSize: "13px",
                        }}
                      >
                        {project.title}
                      </p>

                      <button
                        onClick={() => handleSelectRoom(project)}
                        style={{
                          width: "100%",
                          padding: "9px",
                          background: "#315b4c",
                          color: "white",
                          border: "none",
                          borderRadius: "7px",
                          cursor: "pointer",
                        }}
                      >
                        Select Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ColorLibrary;
