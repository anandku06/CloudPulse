import { useState } from "react";
import { createIncident } from "../api/incident.api";
import { message, toast } from "../api/axios";
export default function IncidentModal({ services, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    serviceId: services[0]?._id || "",
    severity: "Medium",
  });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createIncident(form);
      toast.success("Incident logged");
      onSaved();
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-slate-950/75 grid place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-lg p-6 space-y-4">
        <h2 className="text-xl font-bold">Log incident</h2>
        <input
          required
          placeholder="Incident title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          required
          placeholder="What is happening?"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <select
          required
          value={form.serviceId}
          onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
        >
          <option value="">Select service</option>
          {services.map((s) => (
            <option value={s._id} key={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={form.severity}
          onChange={(e) => setForm({ ...form, severity: e.target.value })}
        >
          {["Low", "Medium", "Critical"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy || !form.serviceId} className="btn">
            {busy ? "Logging…" : "Log incident"}
          </button>
        </div>
      </form>
    </div>
  );
}
