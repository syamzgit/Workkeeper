import { FC, useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sun, Moon, LogOut, User, Settings, ChevronDown } from "lucide-react";
import { useThemeStore } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import { Badge } from "./UI";
import { NotificationCenter } from "./NotificationCenter";

export const TopNavbar: FC = () => {
  const { isDark, toggleDarkMode } = useThemeStore();
  const { logout, user } = useAuthStore();
  const { logoutAdmin } = useAdminAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try { await logoutAdmin(); } catch { /* ignore */ } finally { logout(); }
  };

  // Close avatar menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isAdmin = user?.role === "admin";

  const roleBadgeVariant = isAdmin ? "danger" : "primary";

  return (
    <header className="bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-dark-700/60 sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 h-[60px]">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search employees, records…"
              className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all duration-150"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <NotificationCenter />

          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors duration-150"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-200 dark:bg-dark-700 mx-1" />

          {/* Avatar + Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors"
            >
              {/* Name + Role */}
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">{user?.name}</p>
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <Badge variant={roleBadgeVariant} size="sm">{user?.role || "employee"}</Badge>
                </div>
              </div>

              {/* Avatar */}
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-xl object-cover ring-2 ring-gray-100 dark:ring-dark-700" />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{initials}</span>
                </div>
              )}
              <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform hidden sm:block ${menuOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 shadow-dropdown py-1.5 animate-fadeIn z-50">
                {/* User Info (mobile) */}
                <div className="px-4 py-2.5 border-b border-gray-100 dark:border-dark-700 sm:hidden">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  <Badge variant={roleBadgeVariant} size="sm" className="mt-1">{user?.role}</Badge>
                </div>

                {/* Menu Items — employee only (admin has no employee profile) */}
                {!isAdmin && (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      <User className="h-4 w-4 text-gray-400" /> My Profile
                    </Link>
                    <Link
                      to="/notifications"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      <Settings className="h-4 w-4 text-gray-400" /> Preferences
                    </Link>
                  </>
                )}

                <div className="border-t border-gray-100 dark:border-dark-700 my-1" />

                <button
                  onClick={() => { setMenuOpen(false); handleLogout(); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
