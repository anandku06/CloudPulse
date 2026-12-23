import { useState } from "react";
import { createService, updateService } from "../api/service.api";
import { message, toast } from "../api/axios";
export default function ServiceModal({ service, onClose, onSaved }) {
  const [form, setForm] = useState(
    service || {
      name: "",
      description: "",
      endpointUrl: "",
      status: "Operational",
    },
  );
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await (service ? updateService(service._id, form) : createService(form));
      toast.success("Service saved");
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
        <h2 className="text-xl font-bold">
          {service ? "Edit service" : "Add service"}
        </h2>
        {["name", "description", "endpointUrl"].map((k) => (
          <input
            key={k}
            required={k === "name"}
            placeholder={
              k === "endpointUrl"
                ? "Endpoint URL (optional)"
                : k[0].toUpperCase() + k.slice(1)
            }
            value={form[k] || ""}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          />
        ))}
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          {["Operational", "Degraded", "Outage"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy} className="btn">
            {busy ? "Saving…" : "Save service"}
          </button>
        </div>
      </form>
    </div>
  );
}
