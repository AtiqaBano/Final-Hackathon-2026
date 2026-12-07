
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";

export default function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    area: "",
    password: "",
    role: "Customer",
    inviteCode: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { data } = await axios.post("/auth/signup", form);

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        navigate(
          data.user.role === "Admin" ? "/admin" : "/dashboard",
          { replace: true }
        );
      } else {
        setSuccess(data.message);
        setTimeout(() => navigate("/login"), 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-3 py-6 sm:px-5 sm:py-10">
      <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-xl shadow-navy/5 sm:p-8 md:p-10">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-2xl font-bold text-white">
            S
          </div>

          <h1 className="text-2xl font-bold text-navy sm:text-3xl">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Join Sahulat and access everyday services
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Register As
            </label>

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Customer">Customer</option>
              <option value="Provider">Service Provider</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Full Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Phone Number
            </label>

            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="03XXXXXXXXX"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Area
            </label>

            <input
              name="area"
              value={form.area}
              onChange={handleChange}
              placeholder="e.g. North Nazimabad"
              className={inputClass}
            />
          </div>

          {form.role === "Admin" && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-navy">
                Admin Invitation Code
              </label>

              <input
                type="password"
                name="inviteCode"
                value={form.inviteCode}
                onChange={handleChange}
                placeholder="Enter invitation code"
                required
                className={inputClass}
              />
            </div>
          )}

          {form.role === "Provider" && (
            <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              Your account will remain pending until an Admin approves your
              provider application.
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Create a password (8+ characters)"
                minLength={8}
                required
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-slate-500 hover:text-teal"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal py-3.5 font-semibold text-white transition hover:bg-teal/90 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-semibold text-teal hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
