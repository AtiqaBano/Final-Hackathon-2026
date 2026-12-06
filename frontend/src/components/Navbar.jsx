import { Search, Bell, UserRound } from "lucide-react";

export default function Navbar({ user, unreadCount = 0, onNotificationClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-bold text-navy">Welcome back!</h2>
        <p className="text-sm text-slate-500">
          Manage your services with Sahulat.
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 rounded-xl bg-surface px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <button
          onClick={onNotificationClick}
          className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-surface"
          aria-label="Notifications"
        >
          <Bell size={21} />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal/10 text-teal">
            <UserRound size={21} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-navy">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role || "Customer"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}