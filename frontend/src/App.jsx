
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";
import { io } from "socket.io-client";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import Bookings from "./pages/Bookings";
import Wallet from "./pages/Wallet";
import AdminDashboard from "./pages/AdminDashboard";
import ProviderDashboard from "./pages/ProviderDashboard";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function getRolePath(role) {
  if (role === "Admin") return "/admin";
  if (role === "Provider") return "/provider";
  return "/dashboard";
}

function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");
  const user = getUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRolePath(user.role)} replace />;
  }

  return <Outlet />;
}

// Customer Layout
function AppLayout() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    let socket;

    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_URL}/api/notifications`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      } catch (error) {
        console.error("Notifications error:", error);
      }
    };

    fetchNotifications();

    socket = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("newNotification", (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [token]);

  const markAsRead = async (id) => {
    try {
      await fetch(`${API_URL}/api/notifications/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Mark notification read error:", error);
    }
  };

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-[#F5F7F6]">
      <Sidebar />

      {/* Sidebar ki fixed width ke liye left margin */}
      <div className="ml-64 flex min-w-0 flex-1 flex-col">
        <Navbar
          notifications={notifications}
          unreadCount={unreadCount}
          markAsRead={markAsRead}
        />

        <main className="w-full min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function LoginRedirect() {
  const token = localStorage.getItem("token");
  const user = getUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getRolePath(user.role)} replace />;
}

function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = (data) => {
    const user = data.user || data;

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(user));

    navigate(getRolePath(user.role), { replace: true });
  };

  return <Login onLogin={handleLogin} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginRedirect />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<Signup />} />

        {/* Customer Routes */}
        <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/services" element={<Services />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/wallet" element={<Wallet />} />
          </Route>
        </Route>

        {/* Admin Route */}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Provider Route */}
        <Route element={<ProtectedRoute allowedRoles={["Provider"]} />}>
          <Route path="/provider" element={<ProviderDashboard />} />
        </Route>

        <Route path="*" element={<LoginRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
