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
import PaymentReceipt from "./pages/PaymentReceipt";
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

  if (user.role === "Provider" && user.providerStatus !== "Approved") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function AppLayout() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    let socket;
    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error("Unable to fetch notifications");
        }

        const data = await response.json();

        if (isMounted) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }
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
      if (!isMounted) return;
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      isMounted = false;
      if (socket) socket.disconnect();
    };
  }, [token]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/api/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark notification as read");
      }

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
    <div className="flex min-h-screen w-full min-w-0 max-w-full flex-col overflow-x-hidden bg-[#F5F7F6] md:flex-row">
      <Sidebar />

      <div className="ml-0 flex w-full min-w-0 flex-1 flex-col md:ml-64 md:w-auto">
        <Navbar
          notifications={notifications}
          unreadCount={unreadCount}
          markAsRead={markAsRead}
        />

        <main className="w-full min-w-0 flex-1 overflow-x-hidden px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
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

  if (user.role === "Provider" && user.providerStatus !== "Approved") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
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

        <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/services" element={<Services />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route
              path="/wallet/receipt/:paymentId"
              element={<PaymentReceipt />}
            />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["Provider"]} />}>
          <Route path="/provider" element={<ProviderDashboard />} />
        </Route>

        <Route path="*" element={<LoginRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
