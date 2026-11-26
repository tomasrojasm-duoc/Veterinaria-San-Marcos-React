import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Carrito from "./pages/Carrito.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import RegistroHora from "./pages/RegistroHora.jsx";
import VerHoras from "./pages/VerHoras.jsx";
import Admin from "./pages/Admin.jsx";

function RutaAdmin() {
  try {
    const usuario = JSON.parse(localStorage.getItem("usuarioActual") || "null");
    if (usuario?.rol === "admin") return <Admin />;
  } catch {
    localStorage.removeItem("usuarioActual");
  }
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/registro-hora" element={<RegistroHora />} />
      <Route path="/horas" element={<VerHoras />} />
      <Route path="/admin" element={<RutaAdmin />} />
    </Routes>
  );
}
