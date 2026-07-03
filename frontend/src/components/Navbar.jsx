import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { NotificationBell } from "./NotificationBell";

export function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-white/90 dark:bg-clinic-ink/90 backdrop-blur border-b border-black/5 dark:border-white/10">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-clinic-teal/10"
            aria-label="Open navigation"
          >
            ☰
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-clinic-teal/10 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>

          <NotificationBell />

          {/* User Profile */}
          <div className="relative hidden sm:block">
            <div
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 pl-2 border-l border-black/10 dark:border-white/10 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-clinic-teal text-white flex items-center justify-center text-sm font-medium">
                {user?.name?.[0] || "U"}
              </div>

              <span className="text-sm font-medium text-clinic-ink dark:text-clinic-mist">
                {user?.name}
              </span>

              <span className="text-xs">▼</span>
            </div>

            {showProfile && (
              <div className="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-4">

                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-clinic-teal text-white flex items-center justify-center text-2xl font-bold">
                    {user?.name?.charAt(0)}
                  </div>

                  <h2 className="mt-3 font-semibold text-lg">
                    {user?.name}
                  </h2>

                  <p className="text-gray-500 text-sm">
                    {user?.role}
                  </p>
                </div>

                <hr className="my-4" />

                <div className="space-y-2 text-sm">
                  <p>
                    <strong>ID :</strong> {user?.id}
                  </p>

                  <p>
                    <strong>Email :</strong> {user?.email}
                  </p>

                  <p>
                    <strong>Phone :</strong> {user?.phone || "Not Available"}
                  </p>

                  <p>
                    <strong>Role :</strong> {user?.role}
                  </p>
                </div>

                <button
                  onClick={logout}
                  className="mt-5 w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Logout button */}
          <button
            onClick={logout}
            className="text-sm font-medium px-3 py-2 rounded-lg text-clinic-teal hover:bg-clinic-teal/10 transition-colors"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}