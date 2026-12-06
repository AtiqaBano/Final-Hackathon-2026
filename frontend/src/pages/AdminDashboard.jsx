import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  LogOut,
} from "lucide-react";
import API from "../api/axios";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const [bookingRes, providerRes] = await Promise.all([
        API.get("/bookings/my", config),
        API.get("/providers", config),
      ]);

      const bookingData =
        bookingRes.data.bookings || bookingRes.data;

      const providerData =
        providerRes.data.providers || providerRes.data;

      const bookingList = Array.isArray(bookingData)
        ? bookingData
        : [];

      const providerList = Array.isArray(providerData)
        ? providerData
        : [];

      setBookings(bookingList);
      setProviders(providerList);

      setStats({
        total: bookingList.length,
        requested: bookingList.filter(
          (b) => b.status === "Requested"
        ).length,
        active: bookingList.filter((b) =>
          ["Accepted", "On the way", "In Progress"].includes(b.status)
        ).length,
        completed: bookingList.filter(
          (b) => b.status === "Completed"
        ).length,
      });
    } catch (error) {
      console.error(
        "Admin dashboard:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reviewProvider = async (id, status) => {
    try {
      await API.patch(
        `/providers/${id}/review`,
        { status },
        config
      );

      await loadData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Provider update failed"
      );
    }
  };

  const assignProvider = async (bookingId, providerId) => {
    if (!providerId) return;

    try {
      await API.patch(
        `/bookings/${bookingId}/assign`,
        { providerId },
        config
      );

      await loadData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Provider assignment failed"
      );
    }
  };

  const filtered = bookings.filter((b) =>
    `${b.trackingNumber} ${b.service} ${b.area} ${b.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const cards = [
    {
      label: "Total Bookings",
      value: stats.total || 0,
      icon: ClipboardList,
    },
    {
      label: "Requested",
      value: stats.requested || 0,
      icon: LayoutDashboard,
    },
    {
      label: "Active",
      value: stats.active || 0,
      icon: RefreshCw,
    },
    {
      label: "Completed",
      value: stats.completed || 0,
      icon: CheckCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F6] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#16A6A1]">
              SAHULAT ADMIN
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#102B3F]">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage bookings and service providers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-2 rounded-xl bg-[#102B3F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#19445e]"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{label}</p>
                <Icon className="text-[#16A6A1]" size={21} />
              </div>

              <p className="mt-3 text-3xl font-bold text-[#102B3F]">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Provider Applications */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#102B3F]">
            <Users className="text-[#16A6A1]" />
            Provider Applications
          </h2>

          {providers.length === 0 ? (
            <p className="py-5 text-sm text-slate-500">
              No provider applications found.
            </p>
          ) : (
            providers.map((provider) => (
              <div
                key={provider._id}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-4"
              >
                <div>
                  <p className="font-semibold text-[#102B3F]">
                    {provider.name}
                  </p>

                  <p className="text-sm text-slate-500">
                    {provider.email} · {provider.providerStatus}
                  </p>
                </div>

                {provider.providerStatus === "Pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        reviewProvider(provider._id, "Approved")
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
                    >
                      <CheckCircle size={15} className="mr-1 inline" />
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        reviewProvider(provider._id, "Rejected")
                      }
                      className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white"
                    >
                      <XCircle size={15} className="mr-1 inline" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        {/* All Bookings */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#102B3F]">
              All Bookings
            </h2>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={17} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bookings..."
                className="w-48 text-sm outline-none"
              />
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading...
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No bookings found.
            </p>
          ) : (
            <div className="space-y-3">
              {filtered.map((booking) => (
                <div
                  key={booking._id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#102B3F]">
                        {booking.service}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {booking.trackingNumber} · {booking.area}
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        Status: {booking.status} · Rs. {booking.amount}
                      </p>
                    </div>

                    <span className="rounded-full bg-[#E7F6F4] px-3 py-1 text-xs font-semibold text-[#12817D]">
                      {booking.status}
                    </span>
                  </div>

                  {booking.status === "Requested" && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <select
                        defaultValue=""
                        onChange={(e) =>
                          assignProvider(booking._id, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="">
                          Assign verified provider
                        </option>

                        {providers
                          .filter((p) => p.isVerified)
                          .map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
