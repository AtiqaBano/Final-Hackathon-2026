import { useEffect, useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import axios from "../api/axios";

const statuses = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      const { data } = await axios.get("/bookings/my");
      setBookings(Array.isArray(data) ? data : data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBookings(); }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await axios.patch(`/bookings/${id}/status`, { status: "Cancelled" });
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel booking.");
    }
  };

  const style = {
    Requested: "bg-amber-50 text-amber-700",
    Accepted: "bg-blue-50 text-blue-700",
    "On the way": "bg-purple-50 text-purple-700",
    "In Progress": "bg-indigo-50 text-indigo-700",
    Completed: "bg-green-50 text-green-700",
    Cancelled: "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-navy">My Bookings</h1>
        <p className="mt-2 text-slate-500">Track your service requests and their progress.</p>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <CalendarDays size={40} className="mx-auto mb-3 text-slate-300" />
          <h2 className="font-bold text-navy">No bookings found</h2>
          <p className="mt-2 text-sm text-slate-500">Your service bookings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => (
            <article key={booking._id} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-lg font-bold text-navy">{booking.serviceName || booking.service?.name}</h2>
                  <p className="mt-1 text-xs font-medium text-slate-400">{booking.trackingNumber}</p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><MapPin size={16} />{booking.area} · {booking.address}</p>
                  <p className="mt-2 text-sm text-slate-500">{new Date(booking.scheduledAt).toLocaleString()}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${style[booking.status] || "bg-slate-100 text-slate-600"}`}>{booking.status}</span>
                  <p className="mt-3 font-bold text-navy">Rs. {Number(booking.amount).toLocaleString()}</p>
                  <p className="mt-1 text-xs text-slate-500">Payment: {booking.paymentStatus}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="mb-4 text-sm font-bold text-navy">Booking History</h3>
                <div className="space-y-3">
                  {(booking.statusHistory || []).map((item, index) => (
                    <div key={index} className="flex gap-3 text-sm">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal" />
                      <div>
                        <p className="font-semibold text-navy">{item.status}</p>
                        <p className="text-xs text-slate-400">{item.note || "Status updated"} · {new Date(item.changedAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {booking.status === "Requested" && (
                <button onClick={() => cancelBooking(booking._id)} className="mt-5 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                  Cancel Booking
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}