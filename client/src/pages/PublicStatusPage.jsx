import { useEffect, useState } from "react";
import { services } from "../api/service.api";
import { incidents } from "../api/incident.api";
import { message } from "../api/axios";
import StatusBadge from "../components/StatusBadge";
export default function PublicStatusPage() {
  const [data, setData] = useState({ s: [], i: [] }),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([services(), incidents()])
      .then(([s, i]) => setData({ s: s.data.data, i: i.data.data.slice(0, 8) }))
      .catch((e) => setError(message(e)))
      .finally(() => setLoading(false));
  }, []);
  return (
    <main className="max-w-4xl mx-auto p-5 space-y-6">
      <header className="text-center py-8">
        <p className="text-emerald-300 font-bold">CLOUDPULSE STATUS</p>
        <h1 className="text-3xl font-bold">System status</h1>
        <p className="muted">Live health overview for our services.</p>
      </header>
      {loading ? (
        <p className="text-center muted">Loading status…</p>
      ) : error ? (
        <p className="text-center text-rose-300">{error}</p>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="font-bold mb-3">Services</h2>
            {data.s.length ? (
              data.s.map((s) => (
                <div
                  className="py-3 border-t border-slate-700 flex justify-between"
                  key={s._id}
                >
                  <span>{s.name}</span>
                  <StatusBadge status={s.status} />
                </div>
              ))
            ) : (
              <p className="muted">No services published.</p>
            )}
          </section>
          <section className="card p-5">
            <h2 className="font-bold mb-3">Recent incidents</h2>
            {data.i.length ? (
              data.i.map((i) => (
                <div
                  className="py-3 border-t border-slate-700 flex justify-between"
                  key={i._id}
                >
                  <div>
                    <b>{i.title}</b>
                    <p className="muted text-sm">{i.service?.name}</p>
                  </div>
                  <StatusBadge status={i.status} />
                </div>
              ))
            ) : (
              <p className="muted">No incidents reported.</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
