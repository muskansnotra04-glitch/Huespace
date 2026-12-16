
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_URL from "./api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [colors, setColors] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [colorMessage, setColorMessage] = useState("");
  const [colorError, setColorError] = useState("");
  const [projectMessage, setProjectMessage] = useState("");
  const [projectError, setProjectError] = useState("");

  const [savingColor, setSavingColor] = useState(false);
  const [deletingColor, setDeletingColor] = useState("");
  const [deletingProject, setDeletingProject] = useState("");

  const [colorForm, setColorForm] = useState({
    name: "",
    hex: "#315B4C",
    category: "General",
    description: "",
  });

  const navigate = useNavigate();

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchAdminData = async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (!token || user?.role !== "admin") {
        navigate("/login");
        return;
      }

      const headers = getHeaders();

      const [
        statsResponse,
        usersResponse,
        colorsResponse,
        projectsResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/admin/stats`, { headers }),
        fetch(`${API_URL}/api/admin/users`, { headers }),
        fetch(`${API_URL}/api/colors`, { headers }),
        fetch(`${API_URL}/api/admin/projects`, { headers }),
      ]);

      const statsData = await statsResponse.json();
      const usersData = await usersResponse.json();
      const colorsData = await colorsResponse.json();
      const projectsData = await projectsResponse.json();

      if (!statsResponse.ok) {
        throw new Error(statsData.message || "Unable to load dashboard");
      }

      if (!usersResponse.ok) {
        throw new Error(usersData.message || "Unable to load users");
      }

      if (!colorsResponse.ok) {
        throw new Error(colorsData.message || "Unable to load colours");
      }

      if (!projectsResponse.ok) {
        throw new Error(projectsData.message || "Unable to load projects");
      }

      setStats(statsData);
      setUsers(usersData.users || []);
      setColors(
        Array.isArray(colorsData) ? colorsData : colorsData.colors || []
      );
      setProjects(projectsData.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleColorChange = (e) => {
    const { name, value } = e.target;

    setColorForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddColor = async (e) => {
    e.preventDefault();

    setColorMessage("");
    setColorError("");

    if (!colorForm.name.trim()) {
      setColorError("Please enter a colour name.");
      return;
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(colorForm.hex)) {
      setColorError("Please enter a valid HEX code.");
      return;
    }

    try {
      setSavingColor(true);

      const response = await fetch(`${API_URL}/api/colors`, {
        method: "POST",
        headers: {
          ...getHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(colorForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add colour.");
      }

      setColorMessage("New colour added successfully!");

      setColorForm({
        name: "",
        hex: "#315B4C",
        category: "General",
        description: "",
      });

      await fetchAdminData();
    } catch (err) {
      setColorError(err.message);
    } finally {
      setSavingColor(false);
    }
  };

  const handleDeleteColor = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this colour from the library?"
    );

    if (!confirmDelete) return;

    setColorMessage("");
    setColorError("");

    try {
      setDeletingColor(id);

      const response = await fetch(`${API_URL}/api/colors/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete colour.");
      }

      setColorMessage("Colour removed successfully!");

      await fetchAdminData();
    } catch (err) {
      setColorError(err.message);
    } finally {
      setDeletingColor("");
    }
  };

  // Delete any user's project
  const handleDeleteProject = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this room project?"
    );

    if (!confirmDelete) return;

    setProjectMessage("");
    setProjectError("");

    try {
      setDeletingProject(id);

      const response = await fetch(
        `${API_URL}/api/admin/projects/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete project.");
      }

      setProjectMessage("Project deleted successfully!");

      await fetchAdminData();
    } catch (err) {
      setProjectError(err.message);
    } finally {
      setDeletingProject("");
    }
  };

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: "👥",
    },
    {
      title: "Room Projects",
      value: stats?.totalProjects ?? 0,
      icon: "🏠",
    },
    {
      title: "Available Colours",
      value: stats?.totalColors ?? 0,
      icon: "🎨",
    },
  ];

  const cardStyle = {
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
    marginTop: "35px",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f5ef",
        fontFamily: "Arial, sans-serif",
        padding: "35px 6%",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
        }}
      >
        <div>
          <p
            style={{
              color: "#8b967f",
              letterSpacing: "3px",
              fontSize: "12px",
            }}
          >
            HUESPACE ADMINISTRATION
          </p>

          <h1
            style={{
              color: "#244b3d",
              fontFamily: "Georgia, serif",
              margin: "8px 0",
            }}
          >
            Admin Dashboard
          </h1>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: "#315b4c",
            color: "white",
            border: "none",
            padding: "12px 22px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </header>

      <div style={{ marginTop: "30px" }}>
        <Link
          to="/dashboard"
          style={{
            color: "#315b4c",
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          ← User Dashboard
        </Link>
      </div>

      {loading && (
        <p style={{ marginTop: "30px" }}>Loading admin dashboard...</p>
      )}

      {error && (
        <p style={{ color: "#c0392b", marginTop: "25px" }}>{error}</p>
      )}

      {stats && (
        <>
          {/* Dashboard Statistics */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "22px",
              marginTop: "35px",
            }}
          >
            {statCards.map((card) => (
              <div
                key={card.title}
                style={{
                  background: "white",
                  padding: "28px",
                  borderRadius: "16px",
                  boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
                }}
              >
                <div style={{ fontSize: "30px" }}>{card.icon}</div>

                <h2
                  style={{
                    fontSize: "32px",
                    color: "#244b3d",
                    margin: "15px 0 5px",
                  }}
                >
                  {card.value}
                </h2>

                <p style={{ color: "#888", margin: 0 }}>{card.title}</p>
              </div>
            ))}
          </div>

          {/* Manage Users */}
          <section style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              <div>
                <h2
                  style={{
                    color: "#244b3d",
                    fontFamily: "Georgia, serif",
                    margin: 0,
                  }}
                >
                  Manage All Users
                </h2>

                <p style={{ color: "#888", marginBottom: 0 }}>
                  All registered Huespace accounts
                </p>
              </div>

              <span
                style={{
                  background: "#eaf0e9",
                  color: "#315b4c",
                  padding: "9px 15px",
                  borderRadius: "20px",
                  fontWeight: "bold",
                }}
              >
                {users.length} Users
              </span>
            </div>

            {users.length === 0 ? (
              <p style={{ color: "#888" }}>No users registered yet.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    minWidth: "600px",
                  }}
                >
                  <thead>
                    <tr style={{ color: "#8b967f" }}>
                      <th style={{ padding: "14px" }}>Name</th>
                      <th style={{ padding: "14px" }}>Email</th>
                      <th style={{ padding: "14px" }}>Role</th>
                      <th style={{ padding: "14px" }}>Registered On</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((person) => (
                      <tr
                        key={person._id}
                        style={{
                          borderTop: "1px solid #eee",
                          color: "#555",
                        }}
                      >
                        <td style={{ padding: "14px" }}>{person.name}</td>
                        <td style={{ padding: "14px" }}>{person.email}</td>

                        <td style={{ padding: "14px" }}>
                          <span
                            style={{
                              background:
                                person.role === "admin" ? "#e8efe8" : "#f2f0eb",
                              color:
                                person.role === "admin" ? "#315b4c" : "#777",
                              padding: "6px 12px",
                              borderRadius: "20px",
                              fontSize: "12px",
                              fontWeight: "bold",
                            }}
                          >
                            {person.role}
                          </span>
                        </td>

                        <td style={{ padding: "14px" }}>
                          {person.createdAt
                            ? new Date(person.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Manage Projects */}
          <section style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "22px",
              }}
            >
              <div>
                <span
                  style={{
                    color: "#8b967f",
                    fontSize: "11px",
                    letterSpacing: "2px",
                  }}
                >
                  PROJECT MANAGEMENT
                </span>

                <h2
                  style={{
                    color: "#244b3d",
                    fontFamily: "Georgia, serif",
                    margin: "8px 0",
                  }}
                >
                  Manage All Projects
                </h2>

                <p style={{ color: "#888", margin: 0 }}>
                  View and manage room projects uploaded by all users.
                </p>
              </div>

              <span
                style={{
                  background: "#eaf0e9",
                  color: "#315b4c",
                  padding: "9px 15px",
                  borderRadius: "20px",
                  fontWeight: "bold",
                }}
              >
                {projects.length} Projects
              </span>
            </div>

            {projectMessage && (
              <p style={{ color: "#27834b" }}>{projectMessage}</p>
            )}

            {projectError && (
              <p style={{ color: "#c0392b" }}>{projectError}</p>
            )}

            {projects.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "35px 15px",
                  background: "#f7f5ef",
                  borderRadius: "12px",
                }}
              >
                <div style={{ fontSize: "38px" }}>🏠</div>
                <h3 style={{ color: "#315b4c" }}>No Projects Yet</h3>
                <p style={{ color: "#888" }}>
                  User room projects will appear here.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: "20px",
                }}
              >
                {projects.map((project) => (
                  <div
                    key={project._id}
                    style={{
                      border: "1px solid #eee",
                      borderRadius: "14px",
                      overflow: "hidden",
                      background: "white",
                    }}
                  >
                    {project.image ? (
                      <img
                        src={
                          project.image.startsWith("http")
                            ? project.image
                            : `${API_URL}/${project.image.replace(/^\/+/, "")}`
                        }
                        alt={project.title || "Room project"}
                        style={{
                          width: "100%",
                          height: "180px",
                          objectFit: "cover",
                          display: "block",
                          background: "#f0eee8",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          height: "180px",
                          background: "#f0eee8",
                          display: "grid",
                          placeItems: "center",
                          fontSize: "42px",
                        }}
                      >
                        🏠
                      </div>
                    )}

                    <div style={{ padding: "17px" }}>
                      <h3
                        style={{
                          color: "#244b3d",
                          margin: "0 0 10px",
                          fontFamily: "Georgia, serif",
                        }}
                      >
                        {project.title || "Untitled Room"}
                      </h3>

                      <p
                        style={{
                          color: "#777",
                          fontSize: "13px",
                          margin: "6px 0",
                        }}
                      >
                        <strong>Owner:</strong>{" "}
                        {project.user?.name || "Unknown User"}
                      </p>

                      <p
                        style={{
                          color: "#777",
                          fontSize: "13px",
                          margin: "6px 0",
                          wordBreak: "break-word",
                        }}
                      >
                        <strong>Email:</strong>{" "}
                        {project.user?.email || "N/A"}
                      </p>

                      <p
                        style={{
                          color: "#777",
                          fontSize: "13px",
                          margin: "6px 0 15px",
                        }}
                      >
                        <strong>Status:</strong>{" "}
                        {project.status || "Uploaded"}
                      </p>

                      <button
                        onClick={() => handleDeleteProject(project._id)}
                        disabled={deletingProject === project._id}
                        style={{
                          width: "100%",
                          background: "#f9e9e7",
                          color: "#b44337",
                          border: "none",
                          borderRadius: "8px",
                          padding: "11px",
                          cursor:
                            deletingProject === project._id
                              ? "not-allowed"
                              : "pointer",
                          fontWeight: "bold",
                          opacity:
                            deletingProject === project._id ? 0.6 : 1,
                        }}
                      >
                        {deletingProject === project._id
                          ? "Deleting..."
                          : "Delete Project"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Manage Colours */}
          <section style={cardStyle}>
            <div style={{ marginBottom: "25px" }}>
              <span
                style={{
                  color: "#8b967f",
                  fontSize: "11px",
                  letterSpacing: "2px",
                }}
              >
                YOUR COLOUR COLLECTION
              </span>

              <h2
                style={{
                  color: "#244b3d",
                  fontFamily: "Georgia, serif",
                  margin: "8px 0",
                }}
              >
                Manage Colours
              </h2>

              <p style={{ color: "#888", margin: 0 }}>
                Add beautiful new shades to the Huespace colour library.
              </p>
            </div>

            <form onSubmit={handleAddColor}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: "18px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      color: "#555",
                      fontWeight: "bold",
                    }}
                  >
                    Colour Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Forest Green"
                    value={colorForm.name}
                    onChange={handleColorChange}
                    style={inputStyle}
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      color: "#555",
                      fontWeight: "bold",
                    }}
                  >
                    HEX Code
                  </label>

                  <input
                    type="text"
                    name="hex"
                    value={colorForm.hex}
                    onChange={handleColorChange}
                    placeholder="#315B4C"
                    style={inputStyle}
                    pattern="^#[0-9A-Fa-f]{6}$"
                    required
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      color: "#555",
                      fontWeight: "bold",
                    }}
                  >
                    Category
                  </label>

                  <select
                    name="category"
                    value={colorForm.category}
                    onChange={handleColorChange}
                    style={inputStyle}
                  >
                    <option value="General">General</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Green">Green</option>
                    <option value="Blue">Blue</option>
                    <option value="Warm">Warm</option>
                    <option value="Pastel">Pastel</option>
                    <option value="Earthy">Earthy</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      color: "#555",
                      fontWeight: "bold",
                    }}
                  >
                    Description
                  </label>

                  <input
                    type="text"
                    name="description"
                    placeholder="A soft natural shade"
                    value={colorForm.description}
                    onChange={handleColorChange}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Live Preview */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  flexWrap: "wrap",
                  marginTop: "22px",
                  padding: "15px",
                  background: "#f7f5ef",
                  borderRadius: "12px",
                }}
              >
                <div
                  style={{
                    width: "65px",
                    height: "65px",
                    background: colorForm.hex,
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                  }}
                />

                <div>
                  <strong style={{ color: "#244b3d" }}>
                    {colorForm.name || "Your new colour"}
                  </strong>

                  <p style={{ color: "#888", margin: "5px 0 0" }}>
                    {colorForm.hex.toUpperCase()}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingColor}
                style={{
                  background: "#315b4c",
                  color: "white",
                  border: "none",
                  padding: "13px 25px",
                  borderRadius: "8px",
                  marginTop: "20px",
                  cursor: savingColor ? "not-allowed" : "pointer",
                  opacity: savingColor ? 0.7 : 1,
                }}
              >
                {savingColor ? "Adding..." : "+ Add New Colour"}
              </button>
            </form>

            {colorMessage && (
              <p style={{ color: "#27834b", marginTop: "18px" }}>
                {colorMessage}
              </p>
            )}

            {colorError && (
              <p style={{ color: "#c0392b", marginTop: "18px" }}>
                {colorError}
              </p>
            )}

            <div
              style={{
                borderTop: "1px solid #eee",
                marginTop: "30px",
                paddingTop: "25px",
              }}
            >
              <h3
                style={{
                  color: "#244b3d",
                  fontFamily: "Georgia, serif",
                }}
              >
                Available Colours ({colors.length})
              </h3>

              {colors.length === 0 ? (
                <p style={{ color: "#888" }}>No colours available.</p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "15px",
                    marginTop: "20px",
                  }}
                >
                  {colors.map((color) => (
                    <div
                      key={color._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "14px",
                        border: "1px solid #eee",
                        borderRadius: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          flexShrink: 0,
                          borderRadius: "10px",
                          background: color.hex,
                          border: "1px solid #ddd",
                        }}
                      />

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong
                          style={{
                            color: "#315b4c",
                            display: "block",
                          }}
                        >
                          {color.name}
                        </strong>

                        <span style={{ color: "#888", fontSize: "12px" }}>
                          {color.hex} · {color.category}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteColor(color._id)}
                        disabled={deletingColor === color._id}
                        style={{
                          background: "#f9e9e7",
                          color: "#b44337",
                          border: "none",
                          borderRadius: "7px",
                          padding: "9px 11px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        {deletingColor === color._id ? "..." : "Delete"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
