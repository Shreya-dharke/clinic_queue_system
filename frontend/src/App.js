import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Queue from "./pages/Queue";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/Adminlogin";
import TrackStatus from "./pages/TrackStatus";
import QueueHistory from "./pages/QueueHistory";
import Login from "./pages/PatientLogin";
import Signup from "./pages/PatientSignup";
import Appointment from "./pages/Appointment";
import QueueViewPage from "./components/QueueView";   // ADD THIS

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/home" element={<Home />} />

        <Route path="/appointment" element={<Appointment />} />

        <Route path="/queue" element={<Queue />} />
        <Route path="/queueview" element={<QueueViewPage />} />  {/* ADD THIS */}
        <Route path="/track" element={<TrackStatus />} />

        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/queue-history" element={<QueueHistory />} />

      </Routes>
    </BrowserRouter>
  );
}
