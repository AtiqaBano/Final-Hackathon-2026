import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Wrench, Zap, Wind, Stethoscope, ArrowRight } from "lucide-react";
import axios from "../api/axios";

const services = [
  { id: "home-cleaning", name: "Home Cleaning", category: "Home", price: 2000, icon: Sparkles, description: "Professional home cleaning services." },
  { id: "plumbing", name: "Plumbing", category: "Home", price: 1500, icon: Wrench, description: "Reliable plumbing and repair services." },
  { id: "electrician", name: "Electrician", category: "Home", price: 1000, icon: Zap, description: "Electrical maintenance and repairs." },
  { id: "ac-repair", name: "AC Repair", category: "Home", price: 2500, icon: Wind, description: "AC maintenance and repair services." },
  { id: "doctor", name: "Doctor Consultation", category: "Health", price: 1500, icon: Stethoscope, description: "Book a healthcare consultation." },
];

export default function Services() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ area: "", address: "", scheduledAt: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const bookService = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    setMessage("");

    try {
      await axios.post("/bookings", {
        serviceId: selected.id,
        serviceName: selected.name,
        category: selected.category,
        amount: selected.price,
        area: form.area,
        address: form.address,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
      });
      navigate("/bookings");
    } catch (error) {
      setMessage(error.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-teal">Explore Services</p>
        <h1 className="mt-2 text-3xl font-bold text-navy">What do you need help with?</h1>
        <p className="mt-2 text-slate-500">Choose a service and book it in a few steps.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {services.map(({ id, name, price, description, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setSelected(services.find((s) => s.id === id)); setMessage(""); }}
            className={`rounded-2xl border bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
              selected?.id === id ? "border-teal ring-2 ring-teal/20" : "border-slate-100"
            }`}
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <Icon size={25} />
            </div>
            <h2 className="text-lg font-bold text-navy">{name}</h2>
            <p className="mt-2 text-sm text-slate-500">{description}</p>
            <div className="mt-5 flex items-center justify-between">
              <span className="font-bold text-navy">From Rs. {price.toLocaleString()}</span>
              <ArrowRight size={19} className="text-teal" />
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <form onSubmit={bookService} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-navy">Book {selected.name}</h2>
            <p className="mt-1 text-sm text-slate-500">Complete the details to request this service.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Your area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal" />
            <input required placeholder="Complete address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal" />
            <input required type="datetime-local" min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal sm:col-span-2" />
          </div>

          {message && <p className="text-sm text-red-600">{message}</p>}

          <button disabled={loading} className="rounded-xl bg-teal px-6 py-3 font-semibold text-white hover:bg-teal/90 disabled:opacity-60">
            {loading ? "Submitting..." : `Confirm Booking · Rs. ${selected.price.toLocaleString()}`}
          </button>
        </form>
      )}
    </div>
  );
}