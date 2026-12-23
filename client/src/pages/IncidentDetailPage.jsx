import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { incident, addUpdate } from "../api/incident.api";
import { message, toast } from "../api/axios";
import StatusBadge from "../components/StatusBadge";
export default function IncidentDetailPage() {
  const { id } = useParams(),
    [data, setData] = useState(),
    [form, setForm] = useState({ message: "", status: "" }),
    [busy, setBusy] = useState(false);
  const load = () =>
    incident(id)
      .then((r) => setData(r.data.data))
      .catch((e) => toast.error(message(e)));
  useEffect(load, [id]);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addUpdate(id, {
        message: form.message,
        status: form.status || undefined,
      });
      toast.success("Update posted");
      setForm({ message: "", status: "" });
      load();
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  };
  if (!data) return <p className="p-6 muted">Loading incident…</p>;
  return (
    <main className="max-w-3xl mx-auto p-5 space-y-5">
      <section className="card p-6">
        <div className="flex justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{data.title}</h1>
            <p className="muted">
              {data.service?.name} · {data.description}
            </p>
          </div>
          <StatusBadge status={data.status} />
        </div>
      </section>
      <section className="card p-6">
        <h2 className="font-bold mb-4">Timeline</h2>
        {data.updates?.length ? (
          data.updates.map((u, i) => (
            <div className="border-l-2 border-emerald-400 pl-4 pb-4" key={i}>
              <p>{u.message}</p>
              <p className="muted text-xs">
                {new Date(u.createdAt).toLocaleString()} · {u.status}
              </p>
            </div>
          ))
        ) : (
          <p className="muted">No updates posted.</p>
        )}
        <form onSubmit={submit} className="space-y-3 pt-3">
          <textarea
            required
            placeholder="Post an incident update"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <div className="flex gap-3">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="">Keep current status</option>
              {["Investigating", "Identified", "Resolved"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button disabled={busy} className="btn">
              {busy ? "Posting…" : "Post update"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
