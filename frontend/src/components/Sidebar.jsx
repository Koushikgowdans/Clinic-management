import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ALL_LINKS = [
  { to: "/", label: "Dashboard", icon: "◆", end: true, roles: ["admin", "staff", "doctor"] },
  { to: "/patients", label: "Patients", icon: "●", roles: ["admin", "staff"] },
  { to: "/appointments", label: "Appointments", icon: "▲", roles: ["admin", "staff", "doctor", "patient"] },
];

export function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const links = ALL_LINKS.filter((link) => link.roles.includes(user?.role));

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 z-40 min-h-screen w-64 bg-clinic-tealDark text-clinic-mist
        transform transition-transform duration-200 ease-out
        ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className="px-6 py-6 border-b border-white/10">
          <p className="font-display text-xl tracking-tight">Clinic</p>
          <p className="text-xs text-clinic-mist/60 tracking-widest uppercase">Management Dashboard</p>
        </div>

        <nav className="px-3 py-4 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-clinic-mist/70 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <span aria-hidden="true">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {user?.role && (
          <div className="px-6 mt-4">
            <span className="inline-block text-[10px] uppercase tracking-widest px-2 py-1 rounded-full bg-white/10 text-clinic-mist/70">
              {user.role}
            </span>
          </div>
        )}
      </aside>
    </>
  );
}
