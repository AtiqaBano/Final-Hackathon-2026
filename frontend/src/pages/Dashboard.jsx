
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Wallet,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import axios from "../api/axios";

export default function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [bookingRes, walletRes] = await Promise.all([
          axios.get("/bookings/my"),
          axios.get("/payments/wallet"),
        ]);

        setBookings(
          Array.isArray(bookingRes.data)
            ? bookingRes.data
            : bookingRes.data.bookings || []
        );

        setWallet(walletRes.data.walletBalance || 0);
      } catch (error) {
        console.error("Dashboard loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Bookings",
      value: bookings.filter((b) =>
        ["Requested", "Accepted", "On the way", "In Progress"].includes(b.status)
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Completed",
      value: bookings.filter((b) => b.status === "Completed").length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Wallet Balance",
      value: `Rs. ${Number(wallet).toLocaleString()}`,
      icon: Wallet,
      color: "bg-teal/10 text-teal",
    },
  ];

  const statusStyle = {
    Requested: "bg-amber-50 text-amber-700",
    Accepted: "bg-blue-50 text-blue-700",
    "On the way": "bg-purple-50 text-purple-700",
    "In Progress": "bg-indigo-50 text-indigo-700",
    Completed: "bg-green-50 text-green-700",
    Cancelled: "bg-red-50 text-red-700",
  };

  return (
    <div className="w-full min-w-0 max-w-full space-y-6 overflow-x-hidden">

      {/* Hero */}
      <section className="flex w-full min-w-0 flex-col justify-between gap-6 rounded-3xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-sm font-medium text-teal">
            SAHULAT PLATFORM
          </p>

          <h1 className="break-words text-2xl font-bold sm:text-3xl">
            Your services, simplified.
          </h1>

          <p className="mt-2 text-sm text-slate-300">
            Book trusted everyday services from one place.
          </p>
        </div>

        <Link
          to="/services"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-gold px-5 py-3 font-semibold text-navy transition hover:brightness-105 sm:self-center"
        >
          <Plus size={19} />
          Book a Service
        </Link>
      </section>

      {/* Statistics */}
      <section className="grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className="min-w-0 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-slate-500">{title}</p>
                <h2 className="mt-2 break-words text-2xl font-bold text-navy">
                  {loading ? "..." : value}
                </h2>
              </div>

              <div className={`shrink-0 rounded-xl p-3 ${color}`}>
                <Icon size={23} />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Recent Bookings */}
      <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-navy">
              Recent Bookings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your latest service requests
            </p>
          </div>

          <Link
            to="/bookings"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-teal hover:underline"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading bookings...
          </p>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays
              className="mx-auto mb-3 text-slate-300"
              size={36}
            />
            <p className="font-semibold text-navy">
              No bookings yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Your bookings will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {bookings.slice(0, 5).map((booking) => (
              <div
                key={booking._id}
                className="flex min-w-0 flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0">
                  <p className="break-words font-semibold text-navy">
                    {booking.serviceName ||
                      booking.service?.name ||
                      "Service"}
                  </p>

                  <p className="mt-1 break-words text-xs text-slate-500">
                    {booking.trackingNumber} · {booking.area}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[booking.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {booking.status}
                  </span>

                  <span className="text-sm font-bold text-navy">
                    Rs. {Number(booking.amount).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
