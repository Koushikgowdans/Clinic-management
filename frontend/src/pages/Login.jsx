import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, isAuthenticated, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "admin@clinic.com", password: "" });
  const [errors, setErrors] = useState({});

  if (isAuthenticated) return <Navigate to="/" replace />;

  function validate() {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const ok = await login(form.email, form.password);
    if (ok) navigate("/");
    // `error` (from AuthContext) reflects the real server response — an actual
    // 401 detail, a network error, or a 500 from the API — instead of a guess,
    // so real backend bugs are visible here rather than hidden behind
    // "incorrect password" every time.
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-clinic-mist px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-clinic-teal text-white flex items-center justify-center text-2xl font-display mb-3">
            +
          </div>
          <h1 className="font-display text-2xl text-clinic-ink">Clinic Management</h1>
          <p className="text-clinic-slate text-sm mt-1">Sign in to your dashboard</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl shadow-card p-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-clinic-ink mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-black/10 focus:border-clinic-teal outline-none text-sm"
              placeholder="you@clinic.com"
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-clinic-ink mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-black/10 focus:border-clinic-teal outline-none text-sm"
              placeholder="admin123"
            />
            {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
          </div>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              <p>{error}</p>
              {/^network error/i.test(error) && (
                <p className="mt-1 text-xs text-red-600">
                  Is the backend running at the URL in your frontend's <code>.env</code>
                  {" "}(<code>VITE_API_URL</code>)? Check the backend terminal for errors too.
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-clinic-teal text-white font-medium hover:bg-clinic-tealDark transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-xs text-clinic-slate text-center pt-1 space-y-0.5">
            <span className="block">Demo admin: admin@clinic.com / admin123</span>
            <span className="block">Demo doctor: doctor@clinic.com / doctor123</span>
            <span className="block">Demo patient: patient@clinic.com / patient123</span>
          </p>
        </form>

        <p className="text-sm text-clinic-slate text-center mt-5">
          Don't have an account?{" "}
          <Link to="/signup" className="text-clinic-teal font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
