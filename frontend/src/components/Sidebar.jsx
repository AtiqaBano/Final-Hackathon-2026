
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  Wallet,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Services", path: "/services", icon: BriefcaseBusiness },
  { name: "My Bookings", path: "/bookings", icon: CalendarDays },
  { name: "Wallet", path: "/wallet", icon: Wallet },
];

export default function Sidebar({ onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    if (typeof onLogout === "function") {
      onLogout();
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("/login");
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const navigationLinks = (
    <nav className="flex-1 space-y-2">
      {links.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          onClick={closeMobileMenu}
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
  );

  const logoutButton = (
    <button
      type="button"
      onClick={handleLogout}
      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
    >
      <LogOut size={19} />
      Logout
    </button>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="relative z-40 flex w-full items-center justify-between bg-navy px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal text-lg font-bold">
            S
          </div>

          <div>
            <h1 className="text-lg font-bold">Sahulat</h1>
            <p className="text-[10px] text-slate-300">
              Everyday services
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="rounded-lg p-2 transition hover:bg-white/10"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 flex w-[min(280px,85vw)] flex-col bg-navy px-5 py-7 text-white shadow-2xl">
            <div className="mb-10 flex items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal text-xl font-bold">
                  S
                </div>

                <div>
                  <h1 className="text-xl font-bold tracking-wide">
                    Sahulat
                  </h1>
                  <p className="text-xs text-slate-300">
                    Everyday services
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close menu"
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
              Menu
            </p>

            {navigationLinks}

            <div className="border-t border-white/10 pt-5">
              {logoutButton}

              <p className="mt-5 text-center text-xs text-slate-500">
                Sahulat Platform © 2026
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy px-5 py-7 text-white md:flex">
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

        {navigationLinks}

        <div className="border-t border-white/10 pt-5">
          {logoutButton}

          <p className="mt-5 text-center text-xs text-slate-500">
            Sahulat Platform © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
