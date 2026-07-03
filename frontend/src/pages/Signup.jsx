import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLES = [
  { value: "patient", label: "Patient", blurb: "Book appointments and get live updates" },
  { value: "doctor", label: "Doctor", blurb: "View and manage your appointments" },
  { value: "staff", label: "Clinic staff", blurb: "Manage patients, doctors, and bookings" },
];

const emptyForm = {
  name: "",
  email: "",
  password: "",
  confirm: "",
  role: "patient",
  phone: "",
  age: "",
  gender: "Male",
  specialty: "",
};

export default function Signup() {
  const { signup, isAuthenticated, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  if (isAuthenticated) return <Navigate to="/" replace />;

  function validate() {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = "Enter your full name.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password || form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords don't match.";

    if (form.role === "patient") {
      if (!/^\d{7,15}$/.test(form.phone)) next.phone = "Enter a valid phone number (7–15 digits).";
      if (form.age === "" || Number(form.age) < 0 || Number(form.age) > 120) next.age = "Enter a valid age.";
    }
    if (form.role === "doctor" && !form.specialty.trim()) {
      next.specialty = "Enter your specialty (e.g. Cardiology).";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    };
    if (form.role === "patient") {
      payload.phone = form.phone;
      payload.age = Number(form.age);
      payload.gender = form.gender;
    }
    if (form.role === "doctor") {
      payload.specialty = form.specialty.trim();
    }

    const ok = await signup(payload);
    if (ok) navigate("/");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-clinic-mist px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-clinic-teal text-white flex items-center justify-center text-2xl font-display mb-3">
            +
          </div>
          <h1 className="font-display text-2xl text-clinic-ink">Create your account</h1>
          <p className="text-clinic-slate text-sm mt-1">Choose how you'll use the dashboard</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl shadow-card p-6 space-y-4">
          <div>
            <span className="block text-sm font-medium text-clinic-ink mb-2">I am a...</span>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={`px-2 py-2.5 rounded-lg text-xs font-medium border transition-colors ${
                    form.role === r.value
                      ? "bg-clinic-teal text-white border-clinic-teal"
                      : "border-black/10 text-clinic-slate hover:border-clinic-teal/50"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-clinic-slate mt-2">
              {ROLES.find((r) => r.value === form.role)?.blurb}
            </p>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-clinic-ink mb-1">
              Full name
            </label>
            <input
              id="name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={form.role === "doctor" ? "Dr. Jane Doe" : "Jane Doe"}
            />
            {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-clinic-ink mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
          </div>

          {form.role === "patient" && (
            <>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-clinic-ink mb-1">
                  Mobile number
                </label>
                <input
                  id="phone"
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9880011223"
                />
                {errors.phone && <p className="text-red-600 text-xs mt-1">{errors.phone}</p>}
                <p className="text-xs text-clinic-slate mt-1">
                  Used to send you real-time appointment updates.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-clinic-ink mb-1">
                    Age
                  </label>
                  <input
                    id="age"
                    type="number"
                    className="input"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                  />
                  {errors.age && <p className="text-red-600 text-xs mt-1">{errors.age}</p>}
                </div>
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-clinic-ink mb-1">
                    Gender
                  </label>
                  <select
                    id="gender"
                    className="input"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {form.role === "doctor" && (
            <div>
              <label htmlFor="specialty" className="block text-sm font-medium text-clinic-ink mb-1">
                Specialty
              </label>
              <input
                id="specialty"
                className="input"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="e.g. Cardiology"
              />
              {errors.specialty && <p className="text-red-600 text-xs mt-1">{errors.specialty}</p>}
            </div>
          )}

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-clinic-ink mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
            />
            {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="confirm" className="block text-sm font-medium text-clinic-ink mb-1">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              className="input"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
            {errors.confirm && <p className="text-red-600 text-xs mt-1">{errors.confirm}</p>}
          </div>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-clinic-teal text-white font-medium hover:bg-clinic-tealDark transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-clinic-slate text-center mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-clinic-teal font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
