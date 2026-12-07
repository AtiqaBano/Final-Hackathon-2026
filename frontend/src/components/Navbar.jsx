import { useState } from "react";
import { Search, Bell, UserRound, X, CheckCheck } from "lucide-react";

export default function Navbar({
  user,
  notifications = [],
  unreadCount = 0,
  markAsRead,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead && markAsRead) {
      await markAsRead(notification._id);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex min-h-20 w-full min-w-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-3 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <h2 className="text-base font-bold text-navy sm:text-lg">
          Welcome back!
        </h2>
        <p className="text-xs text-slate-500 sm:text-sm">
          Manage your services with Sahulat.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-xl bg-surface px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="relative">
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-surface"
            aria-label="Notifications"
            aria-expanded={isOpen}
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <h3 className="font-bold text-navy">Notifications</h3>
                  <p className="text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-surface"
                  aria-label="Close notifications"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[380px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`w-full border-b border-slate-100 px-4 py-3 text-left transition hover:bg-surface ${
                        !notification.isRead ? "bg-teal/5" : "bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                            notification.isRead
                              ? "bg-slate-300"
                              : "bg-teal"
                          }`}
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-navy">
                            {notification.title || "New Notification"}
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-600">
                            {notification.message || notification.body || "You have a new notification."}
                          </p>

                          <p className="mt-2 text-xs text-slate-400">
                            {notification.createdAt
                              ? new Date(notification.createdAt).toLocaleString()
                              : "Recently"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center">
                    <Bell className="mx-auto mb-2 text-slate-300" size={28} />
                    <p className="text-sm font-medium text-slate-600">
                      No notifications yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      New notifications will appear here.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 px-4 py-3">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <CheckCheck size={15} />
                  Real-time notifications
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:gap-3 sm:pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal/10 text-teal sm:h-10 sm:w-10">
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
