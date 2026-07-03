import { useState, useEffect } from "react";

const emptyForm = { name: "", age: "", gender: "Male", phone: "", email: "", address: "" };

export function PatientFormModal({ patient, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (patient) {
      setForm({
        name: patient.name || "",
        age: patient.age ?? "",
        gender: patient.gender || "Male",
        phone: patient.phone || "",
        email: patient.email || "",
        address: patient.address || "",
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [patient]);

  function validate() {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = "Enter the patient's full name.";
    if (form.age === "" || Number(form.age) < 0 || Number(form.age) > 120) next.age = "Enter a valid age (0–120).";
    if (!/^\d{7,15}$/.test(form.phone)) next.phone = "Enter a valid phone number (7–15 digits).";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      age: Number(form.age),
      email: form.email.trim() === "" ? null : form.email.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white dark:bg-clinic-ink rounded-2xl shadow-card w-full max-w-md p-6">
        <h2 className="font-display text-xl text-clinic-ink dark:text-clinic-mist mb-4">
          {patient ? "Edit patient" : "Add patient"}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Field label="Full name" error={errors.name}>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Age" error={errors.age}>
              <input
                type="number"
                className="input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </Field>
            <Field label="Gender">
              <select
                className="input"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>
          </div>

          <Field label="Phone" error={errors.phone}>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>

          <Field label="Email (optional)" error={errors.email}>
            <input
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>

          <Field label="Address (optional)">
            <input
              className="input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-clinic-slate hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-clinic-teal text-white hover:bg-clinic-tealDark disabled:opacity-60"
            >
              {saving ? "Saving..." : patient ? "Save changes" : "Add patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-clinic-ink dark:text-clinic-mist mb-1">{label}</label>
      {children}
      {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
    </div>
  );
}
