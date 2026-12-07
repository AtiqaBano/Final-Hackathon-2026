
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
    <div className="w-full min-w-0 max-w-full space-y-5 overflow-x-hidden sm:space-y-6">

      {/* Hero Section */}
      <section className="flex w-full min-w-0 flex-col justify-between gap-5 rounded-2xl bg-navy p-5 text-white sm:rounded-3xl sm:p-8 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-xs font-semibold tracking-wider text-teal sm:text-sm">
            SAHULAT PLATFORM
          </p>

          <h1 className="break-words text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            Your services, simplified.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Book trusted everyday services from one place.
          </p>
        </div>

        <Link
          to="/services"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-navy transition hover:brightness-105 sm:w-fit sm:text-base"
        >
          <Plus size={19} />
          Book a Service
        </Link>
      </section>

      {/* Statistics */}
      <section className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words text-xs text-slate-500 sm:text-sm">
                  {title}
                </p>

                <h2 className="mt-2 break-words text-xl font-bold text-navy sm:text-2xl">
                  {loading ? "..." : value}
                </h2>
              </div>

              <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${color}`}>
                <Icon size={21} className="sm:h-6 sm:w-6" />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Recent Bookings */}
      <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-6">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-navy sm:text-lg">
              Recent Bookings
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Your latest service requests
            </p>
          </div>

          <Link
            to="/bookings"
            className="flex shrink-0 items-center gap-1 text-xs font-semibold text-teal hover:underline sm:text-sm"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading bookings...
          </p>
        ) : bookings.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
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
                className="flex min-w-0 flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-navy sm:text-base">
                    {booking.serviceName ||
                      booking.service?.name ||
                      "Service"}
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    {booking.trackingNumber || "No tracking number"}
                    {" · "}
                    {booking.area || "Area not specified"}
                  </p>
                </div>

                <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[booking.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {booking.status}
                  </span>

                  <span className="text-sm font-bold text-navy">
                    Rs. {Number(booking.amount || 0).toLocaleString()}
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
