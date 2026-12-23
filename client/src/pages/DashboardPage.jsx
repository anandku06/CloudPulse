import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { services as getServices } from "../api/service.api";
import { incidents as getIncidents, addUpdate } from "../api/incident.api";
import { message, toast } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ServiceModal from "../components/ServiceModal";
import IncidentModal from "../components/IncidentModal";

export default function DashboardPage() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [incidentList, setIncidentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null);
  const load = async () => {
    setLoading(true);
    try {
      const [s, i] = await Promise.all([
        getServices({ search, status }),
        getIncidents({ status: "Investigating" }),
      ]);
      setServices(s.data.data);
      setIncidentList(i.data.data);
    } catch (error) {
      toast.error(message(error));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search, status]);
  const active = incidentList.filter((item) => item.status !== "Resolved");
  const resolve = async (id) => {
    try {
      await addUpdate(id, {
        message: "Incident resolved from dashboard.",
        status: "Resolved",
      });
      toast.success("Incident resolved");
      load();
    } catch (error) {
      toast.error(message(error));
    }
  };
  const saveComplete = () => {
    setModal(null);
    load();
  };
  const ownedByUser = (service) =>
    String(service.createdBy) === String(user?.id);
  return (
    <main className="max-w-7xl mx-auto p-5 space-y-6">
      <section className="flex flex-wrap gap-3 justify-between">
        <div>
          <h1 className="text-3xl font-bold">Operations dashboard</h1>
          <p className="muted">Your cloud services at a glance.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => setModal("new-service")}>
            Add service
          </button>
          <button className="btn" onClick={() => setModal("new-incident")}>
            Log incident
          </button>
        </div>
      </section>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Total services", services.length],
          [
            "Operational",
            services.filter((item) => item.status === "Operational").length,
          ],
          ["Active incidents", active.length],
          [
            "Resolved incidents",
            incidentList.filter((item) => item.status === "Resolved").length,
          ],
        ].map(([label, value]) => (
          <div className="card p-4" key={label}>
            <p className="muted text-sm">{label}</p>
            <b className="text-3xl">{value}</b>
          </div>
        ))}
      </section>
      <section className="flex gap-3 flex-wrap">
        <input
          className="max-w-sm"
          placeholder="Search services"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="max-w-48"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          {["Operational", "Degraded", "Outage"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </section>
      {loading ? (
        <p className="muted">Loading dashboard…</p>
      ) : (
        <section className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <h2 className="font-bold mb-3">Services</h2>
            {services.length ? (
              services.map((service) => (
                <div
                  className="border-t border-slate-700 py-3 flex justify-between gap-3"
                  key={service._id}
                >
                  <div>
                    <b>{service.name}</b>
                    <p className="muted text-sm">
                      {service.description || "No description"}
                    </p>
                    {ownedByUser(service) && (
                      <button
                        className="text-emerald-300 text-sm mt-2"
                        onClick={() => setModal(service)}
                      >
                        Edit service
                      </button>
                    )}
                  </div>
                  <StatusBadge status={service.status} />
                </div>
              ))
            ) : (
              <p className="muted">No services yet.</p>
            )}
          </div>
          <div className="card p-5">
            <h2 className="font-bold mb-3">Active incidents</h2>
            {active.length ? (
              active.map((item) => (
                <div className="border-t border-slate-700 py-3" key={item._id}>
                  <div className="flex justify-between gap-2">
                    <Link to={`/incidents/${item._id}`}>
                      <b>{item.title}</b>
                      <p className="muted text-sm">{item.service?.name}</p>
                    </Link>
                    <StatusBadge status={item.severity} />
                  </div>
                  <button
                    onClick={() => resolve(item._id)}
                    className="text-emerald-300 text-sm mt-2"
                  >
                    Resolve now
                  </button>
                </div>
              ))
            ) : (
              <p className="muted">No active incidents.</p>
            )}
          </div>
        </section>
      )}
      {modal === "new-service" && (
        <ServiceModal
          service={null}
          onClose={() => setModal(null)}
          onSaved={saveComplete}
        />
      )}
      {modal === "new-incident" && (
        <IncidentModal
          services={services}
          onClose={() => setModal(null)}
          onSaved={saveComplete}
        />
      )}
      {modal && typeof modal === "object" && (
        <ServiceModal
          service={modal}
          onClose={() => setModal(null)}
          onSaved={saveComplete}
        />
      )}
    </main>
  );
}
