
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  RefreshCw,
  MapPin,
  CalendarDays,
  CheckCircle,
  Clock,
  LogOut,
  ClipboardList,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUSES = ["Accepted", "On the way", "In Progress", "Completed"];

export default function ProviderDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/bookings/my`, {
        headers,
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to load bookings");

      setBookings(data.bookings || data);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchBookings();
  }, []);

  const updateStatus = async (bookingId, status) => {
    try {
      setUpdating(bookingId);

      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      await fetchBookings();
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdating("");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const active = bookings.filter(
    (b) => !["Completed", "Cancelled"].includes(b.status)
  ).length;

  const completed = bookings.filter(
    (b) => b.status === "Completed"
  ).length;

  const getNextStatus = (status) => {
    const transitions = {
      Requested: "Accepted",
      Accepted: "On the way",
      "On the way": "In Progress",
      "In Progress": "Completed",
    };

    return transitions[status];
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-[#16A6A1]">
              SAHULAT PROVIDER
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#102B3F]">
              My Dashboard
            </h1>
            <p className="mt-1 text-slate-500">
              Manage your assigned service bookings.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchBookings}
              className="flex items-center gap-2 rounded-xl bg-[#102B3F] px-4 py-3 font-semibold text-white"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Assigned Bookings", value: bookings.length, icon: ClipboardList },
            { label: "Active Jobs", value: active, icon: Clock },
            { label: "Completed Jobs", value: completed, icon: CheckCircle },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{label}</p>
                <Icon className="text-[#16A6A1]" size={22} />
              </div>
              <p className="mt-3 text-3xl font-bold text-[#102B3F]">{value}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <BriefcaseBusiness className="text-[#16A6A1]" size={24} />
            <h2 className="text-xl font-bold text-[#102B3F]">
              Assigned Bookings
            </h2>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading bookings...
            </p>
          ) : bookings.length === 0 ? (
            <div className="py-12 text-center">
              <ClipboardList className="mx-auto text-slate-300" size={42} />
              <p className="mt-3 font-semibold text-[#102B3F]">
                No assigned bookings yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                New assigned jobs will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const nextStatus = getNextStatus(booking.status);

                return (
                  <div
                    key={booking._id}
                    className="rounded-xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#102B3F]">
                          {booking.service}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {booking.trackingNumber}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#E7F6F4] px-3 py-1 text-xs font-semibold text-[#12817D]">
                        {booking.status}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                      <p className="flex items-center gap-2">
                        <MapPin size={17} />
                        {booking.area || booking.address || "Location not provided"}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={17} />
                        {booking.scheduledAt
                          ? new Date(booking.scheduledAt).toLocaleString()
                          : "Schedule not available"}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <p className="font-bold text-[#102B3F]">
                        Rs. {booking.amount}
                      </p>

                      {nextStatus && (
                        <button
                          disabled={updating === booking._id}
                          onClick={() => updateStatus(booking._id, nextStatus)}
                          className="rounded-xl bg-[#16A6A1] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {updating === booking._id
                            ? "Updating..."
                            : `Mark ${nextStatus}`}
                        </button>
                      )}

                      {booking.status === "Completed" && (
                        <span className="font-semibold text-emerald-600">
                          Job Completed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
