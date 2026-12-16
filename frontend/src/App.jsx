
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import MyProjects from "./MyProjects";
import WallSelection from "./WallSelection";
import ColorLibrary from "./ColorLibrary";
import AdminDashboard from "./AdminDashboard";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/wall-selection" element={<WallSelection />} />
        <Route path="/colors" element={<ColorLibrary />} />
        <Route path="/admin" element={<AdminDashboard />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
