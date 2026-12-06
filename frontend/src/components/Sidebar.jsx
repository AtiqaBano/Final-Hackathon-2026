import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  Wallet,
  Settings,
  LogOut,
  HandHelping,
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Services", path: "/services", icon: BriefcaseBusiness },
  { name: "My Bookings", path: "/bookings", icon: CalendarDays },
  { name: "Wallet", path: "/wallet", icon: Wallet },
];

export default function Sidebar({ onLogout }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-navy px-5 py-7 text-white">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal text-xl font-bold">
          S
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide">Sahulat</h1>
          <p className="text-xs text-slate-300">Everyday services</p>
        </div>
      </div>

      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        Menu
      </p>

      <nav className="flex-1 space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-teal text-white shadow-lg"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 pt-5">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={19} />
          Logout
        </button>
        <p className="mt-5 text-center text-xs text-slate-500">
          Sahulat Platform © 2026
        </p>
      </div>
    </aside>
  );
}