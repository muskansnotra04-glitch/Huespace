
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "./WallSelection.css";

function ToolIcon({ type }) {
  const common = {
    width: 21,
    height: 21,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (type === "undo") {
    return (
      <svg {...common}>
        <path d="M3 7v6h6" />
        <path d="M21 17a9 9 0 0 0-15-6L3 13" />
      </svg>
    );
  }

  if (type === "redo") {
    return (
      <svg {...common}>
        <path d="M21 7v6h-6" />
        <path d="M3 17a9 9 0 0 1 15-6l3 2" />
      </svg>
    );
  }

  if (type === "eye") {
    return (
      <svg {...common}>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  if (type === "paint") {
    return (
      <svg {...common}>
        <path d="m14 6 4 4" />
        <path d="m3 21 3.5-.8L19 7.7a2.8 2.8 0 0 0-4-4L2.5 16.2 3 21Z" />
        <path d="M13 7 17 3" />
      </svg>
    );
  }

  return null;
}

function cloneStrokes(strokes) {
  return strokes.map((stroke) => ({
    ...stroke,
    points: stroke.points.map((point) => ({ ...point })),
  }));
}

function WallSelection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const historyRef = useRef([]);
  const redoRef = useRef([]);

  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);

  const [color, setColor] = useState(() => {
    const selectedColor = searchParams.get("color");

    return /^#[0-9A-Fa-f]{6}$/.test(selectedColor || "")
      ? selectedColor
      : "#A9B49A";
  });

  const [brushSize, setBrushSize] = useState(35);
  const [opacity, setOpacity] = useState(65);
  const [showOriginal, setShowOriginal] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const updateHistoryVersion = () => {
    setHistoryVersion((version) => version + 1);
  };

  // Render original image and separate colour layers
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image || !image.complete || !image.naturalWidth) {
      return;
    }

    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    if (showOriginal) return;

    const allStrokes = [...strokesRef.current];

    if (currentStrokeRef.current) {
      allStrokes.push(currentStrokeRef.current);
    }

    const layers = new Map();

    allStrokes.forEach((stroke) => {
      if (!stroke.points.length) return;

      const key = `${stroke.color}_${stroke.opacity}`;

      if (!layers.has(key)) {
        layers.set(key, {
          color: stroke.color,
          opacity: stroke.opacity,
          strokes: [],
        });
      }

      layers.get(key).strokes.push(stroke);
    });

    layers.forEach((layer) => {
      const paintLayer = document.createElement("canvas");

      paintLayer.width = canvas.width;
      paintLayer.height = canvas.height;

      const layerContext = paintLayer.getContext("2d");

      layerContext.strokeStyle = "#ffffff";
      layerContext.fillStyle = "#ffffff";
      layerContext.lineCap = "round";
      layerContext.lineJoin = "round";

      layer.strokes.forEach((stroke) => {
        const points = stroke.points;

        if (!points.length) return;

        layerContext.beginPath();
        layerContext.lineWidth = stroke.size;
        layerContext.moveTo(points[0].x, points[0].y);

        if (points.length === 1) {
          layerContext.lineTo(points[0].x, points[0].y);
        } else {
          for (let i = 1; i < points.length; i++) {
            layerContext.lineTo(points[i].x, points[i].y);
          }
        }

        layerContext.stroke();
      });

      layerContext.globalCompositeOperation = "source-in";
      layerContext.fillStyle = layer.color;
      layerContext.fillRect(0, 0, paintLayer.width, paintLayer.height);

      context.save();
      context.globalAlpha = layer.opacity / 100;
      context.drawImage(paintLayer, 0, 0);
      context.restore();
    });
  };

  // Fetch user's projects
  useEffect(() => {
    const fetchProjects = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/projects", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load projects.");
        }

        const projectList = Array.isArray(data)
          ? data
          : data.projects || [];

        setProjects(projectList);

        const requestedId = searchParams.get("projectId");

        const requestedProject = projectList.find(
          (project) => project._id === requestedId
        );

        setSelectedProject(requestedProject || projectList[0] || null);
      } catch (error) {
        setMessage(error.message || "Could not load projects.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [token, navigate, searchParams]);

  // Load selected room photo safely with CORS
  useEffect(() => {
    let isActive = true;

    imageRef.current = null;
    setImageLoaded(false);

    strokesRef.current = [];
    currentStrokeRef.current = null;
    historyRef.current = [];
    redoRef.current = [];

    setShowOriginal(false);
    setMessage("");
    updateHistoryVersion();

    if (!selectedProject) {
      return () => {
        isActive = false;
      };
    }

    const image = new Image();

    // IMPORTANT: CORS must be set BEFORE image.src
    image.crossOrigin = "anonymous";

    image.onload = () => {
      if (!isActive) return;

      const canvas = canvasRef.current;

      if (!canvas) return;

      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      imageRef.current = image;
      setImageLoaded(true);

      renderCanvas();
    };

    image.onerror = () => {
      if (!isActive) return;

      imageRef.current = null;
      setImageLoaded(false);

      setMessage(
        "Could not load room image. Please check the image URL and backend CORS settings."
      );
    };

    const imageUrl = selectedProject.image.startsWith("http")
      ? selectedProject.image
      : `http://localhost:5000${selectedProject.image}`;

    image.src = imageUrl;

    return () => {
      isActive = false;
      image.onload = null;
      image.onerror = null;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject]);

  useEffect(() => {
    renderCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showOriginal, historyVersion, imageLoaded]);

  // Mouse position relative to canvas
  const getPosition = (event) => {
    const canvas = canvasRef.current;

    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return null;

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  // Save history
  const saveHistory = () => {
    historyRef.current.push(cloneStrokes(strokesRef.current));

    if (historyRef.current.length > 30) {
      historyRef.current.shift();
    }

    redoRef.current = [];
    updateHistoryVersion();
  };

  // Start painting
  const startDrawing = (event) => {
    if (!canvasRef.current || !imageRef.current || !imageLoaded) return;

    if (event.button !== undefined && event.button !== 0) return;

    event.preventDefault();

    const position = getPosition(event);

    if (!position) return;

    saveHistory();

    setShowOriginal(false);
    setMessage("");

    currentStrokeRef.current = {
      color,
      opacity,
      size: brushSize,
      points: [position],
    };

    canvasRef.current.setPointerCapture?.(event.pointerId);

    renderCanvas();
  };

  // Continue painting
  const draw = (event) => {
    if (!currentStrokeRef.current) return;

    event.preventDefault();

    const position = getPosition(event);

    if (!position) return;

    currentStrokeRef.current.points.push(position);

    renderCanvas();
  };

  // Finish current stroke
  const stopDrawing = () => {
    if (!currentStrokeRef.current) return;

    strokesRef.current.push(currentStrokeRef.current);
    currentStrokeRef.current = null;

    renderCanvas();
    updateHistoryVersion();
  };

  // Undo
  const undo = () => {
    if (currentStrokeRef.current) stopDrawing();

    if (!historyRef.current.length) return;

    redoRef.current.push(cloneStrokes(strokesRef.current));

    strokesRef.current = historyRef.current.pop();

    updateHistoryVersion();
    renderCanvas();
  };

  // Redo
  const redo = () => {
    if (currentStrokeRef.current) stopDrawing();

    if (!redoRef.current.length) return;

    historyRef.current.push(cloneStrokes(strokesRef.current));

    strokesRef.current = redoRef.current.pop();

    updateHistoryVersion();
    renderCanvas();
  };

  // Clear all painting
  const clearSelection = () => {
    if (currentStrokeRef.current) stopDrawing();

    if (!strokesRef.current.length) return;

    saveHistory();

    strokesRef.current = [];

    renderCanvas();
    updateHistoryVersion();

    setMessage("All paint strokes cleared.");
  };

  // Before and After
  const handleBeforeAfter = () => {
    if (currentStrokeRef.current) stopDrawing();

    setShowOriginal((current) => !current);
  };

  // Save painted design
  const saveDesign = async () => {
    if (!selectedProject || !canvasRef.current || !imageLoaded) {
      setMessage("Please wait for your room image to load.");
      return;
    }

    if (showOriginal) {
      setMessage("Please switch to After view before saving.");
      return;
    }

    if (!strokesRef.current.length) {
      setMessage("Please paint the wall before saving.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      // Export canvas as PNG
      const imageData = canvasRef.current.toDataURL("image/png");

      const response = await fetch(
        `http://localhost:5000/api/projects/${selectedProject._id}/save-design`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            imageData,
            title: `${selectedProject.title} - Painted Design`,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save design.");
      }

      setMessage("Your painted design has been saved successfully!");
    } catch (error) {
      console.error("Save design error:", error);

      if (error.name === "SecurityError") {
        setMessage(
          "Canvas security error: the room image server must allow CORS. Please check backend CORS settings."
        );
      } else {
        setMessage(error.message || "Something went wrong while saving.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="wall-loading">Loading your projects...</div>;
  }

  return (
    <div className="wall-page">
      <aside className="wall-sidebar">
        <Link to="/dashboard" className="wall-brand">
          Huespace<span>.</span>
        </Link>

        <p className="wall-sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="wall-nav-link">
          Dashboard
        </Link>

        <Link to="/projects" className="wall-nav-link">
          My Projects
        </Link>

        <Link to="/colors" className="wall-nav-link">
          Colour Library
        </Link>

        <Link to="/wall-selection" className="wall-nav-link active">
          Wall Studio
        </Link>

        <button className="wall-logout" onClick={handleLogout}>
          Sign Out
        </button>
      </aside>

      <main className="wall-main">
        <div className="wall-heading">
          <span className="wall-eyebrow">CREATIVE STUDIO</span>

          <h1>
            Wall Paint <span>Studio</span>
          </h1>

          <p>Give your room a fresh new look, one colour at a time.</p>
        </div>

        {!selectedProject ? (
          <div className="wall-empty">
            <h2>No room photos found</h2>

            <p>
              Upload a room photo from your dashboard to start painting.
            </p>

            <Link to="/dashboard" className="wall-save-button">
              Upload Room Photo
            </Link>
          </div>
        ) : (
          <>
            <div className="wall-toolbar">
              <div className="wall-control project-control">
                <label htmlFor="project-select">Room Photo</label>

                <select
                  id="project-select"
                  value={selectedProject._id}
                  onChange={(event) => {
                    const project = projects.find(
                      (item) => item._id === event.target.value
                    );

                    setSelectedProject(project || null);
                  }}
                >
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="wall-control">
                <label htmlFor="paint-color">Paint Colour</label>

                <input
                  id="paint-color"
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  title="Choose colour for your next brush stroke"
                />

                <span style={{ fontSize: "12px", color: "#777" }}>
                  {color}
                </span>
              </div>

              <div className="wall-control">
                <label htmlFor="brush-size">
                  Brush Size: {brushSize}
                </label>

                <input
                  id="brush-size"
                  type="range"
                  min="5"
                  max="100"
                  value={brushSize}
                  onChange={(event) =>
                    setBrushSize(Number(event.target.value))
                  }
                />
              </div>

              <div className="wall-control">
                <label htmlFor="paint-opacity">
                  Opacity: {opacity}%
                </label>

                <input
                  id="paint-opacity"
                  type="range"
                  min="10"
                  max="100"
                  value={opacity}
                  onChange={(event) =>
                    setOpacity(Number(event.target.value))
                  }
                />
              </div>

              <div className="wall-control wall-tools">
                <label>Editing Tools</label>

                <div className="wall-icon-group">
                  <button
                    type="button"
                    className="tool-icon-button"
                    onClick={undo}
                    disabled={historyRef.current.length === 0}
                    title="Undo"
                    aria-label="Undo"
                  >
                    <ToolIcon type="undo" />
                  </button>

                  <button
                    type="button"
                    className="tool-icon-button"
                    onClick={redo}
                    disabled={redoRef.current.length === 0}
                    title="Redo"
                    aria-label="Redo"
                  >
                    <ToolIcon type="redo" />
                  </button>

                  <button
                    type="button"
                    className={`tool-icon-button ${
                      showOriginal ? "selected" : ""
                    }`}
                    onClick={handleBeforeAfter}
                    title={showOriginal ? "Show After" : "Show Before"}
                    aria-label={showOriginal ? "Show After" : "Show Before"}
                  >
                    <ToolIcon type={showOriginal ? "paint" : "eye"} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="clear-selection"
                onClick={clearSelection}
              >
                Clear Selection
              </button>
            </div>

            <p className="wall-colour-tip">
              Choose a new colour anytime. Each colour is kept separately.
              Opacity is applied once to each colour layer.
            </p>

            <div className="wall-canvas-wrapper">
              {!imageLoaded && (
                <p className="wall-tip">Loading room image...</p>
              )}

              <canvas
                ref={canvasRef}
                onPointerDown={startDrawing}
                onPointerMove={draw}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
                onLostPointerCapture={stopDrawing}
              />
            </div>

            <p className="wall-tip">
              Tip: Draw over the wall area with your mouse. Use Undo if you
              make a mistake.
            </p>

            <div className="wall-bottom-actions">
              <span className="wall-history-count">
                Undo steps available: {historyRef.current.length} / 30
              </span>

              <button
                type="button"
                className="wall-save-button"
                onClick={saveDesign}
                disabled={saving || !imageLoaded}
              >
                {saving ? "Saving..." : "Save Design"}
              </button>
            </div>

            {message && (
              <p className="wall-message" role="status">
                {message}
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default WallSelection;
