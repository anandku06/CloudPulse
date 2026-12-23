import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Gauge,
  LayoutGrid,
  ListFilter,
  Plus,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";
import { services as getServices } from "../api/service.api";
import { incidents as getIncidents, addUpdate } from "../api/incident.api";
import { message, toast } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ServiceModal from "../components/ServiceModal";
import IncidentModal from "../components/IncidentModal";

const metrics = (services, incidents) => [
  {
    label: "Total services",
    value: services.length,
    note: "Across this workspace",
    icon: Server,
    tone: "mint",
  },
  {
    label: "Operational",
    value: services.filter((service) => service.status === "Operational")
      .length,
    note: `Of ${services.length} monitored services`,
    icon: Check,
    tone: "green",
  },
  {
    label: "Active incidents",
    value: incidents.filter((incident) => incident.status !== "Resolved")
      .length,
    note: "Needs attention",
    icon: CircleAlert,
    tone: "coral",
  },
  {
    label: "Resolved incidents",
    value: incidents.filter((incident) => incident.status === "Resolved")
      .length,
    note: "All time",
    icon: ShieldCheck,
    tone: "mint",
  },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [services, setServices] = useState([]);
  const [incidentList, setIncidentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null);
  const load = async () => {
    setLoading(true);
    try {
      const [serviceResponse, incidentResponse] = await Promise.all([
        getServices({ search, status }),
        getIncidents(),
      ]);
      setServices(serviceResponse.data.data);
      setIncidentList(incidentResponse.data.data);
    } catch (error) {
      toast.error(message(error));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const timer = setTimeout(load, 220);
    return () => clearTimeout(timer);
  }, [search, status]);
  const active = incidentList.filter(
    (incident) => incident.status !== "Resolved",
  );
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
  const ownedByUser = (service) =>
    String(service.createdBy) === String(user?.id);
  const hasOutage = services.some((service) => service.status === "Outage");
  const hasDegraded = services.some((service) => service.status === "Degraded");
  const headline = hasOutage
    ? "Service disruption"
    : hasDegraded
      ? "Partial service degradation"
      : "All systems operational";
  const detail = hasOutage
    ? "One or more services are currently unavailable."
    : hasDegraded
      ? "Some services are experiencing reduced performance."
      : "All monitored services are running normally.";
  const saveComplete = () => {
    setModal(null);
    load();
  };
  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand">
          <span className="brand-mark">
            <Activity size={20} />
          </span>
          <span>CloudPulse</span>
        </Link>
        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-nav">
          <a className="active" href="#overview">
            <LayoutGrid size={16} />
            Overview
          </a>
          <a href="#services">
            <Server size={16} />
            Services
          </a>
          <a href="#incidents">
            <Bell size={16} />
            Incidents {active.length > 0 && <b>{active.length}</b>}
          </a>
        </nav>
        <div className="sidebar-divider" />
        <Link className="sidebar-public" to="/">
          <ChevronRight size={15} />
          Public status
        </Link>
        <div className="sidebar-profile">
          <span className="profile-icon">{user?.name?.slice(0, 1) || "U"}</span>
          <div>
            <strong>{user?.name || "Workspace user"}</strong>
            <small>Engineering</small>
          </div>
          <button onClick={logout} title="Log out">
            ↗
          </button>
        </div>
      </aside>
      <main className="dashboard-main" id="overview">
        <div className="dashboard-breadcrumb">
          <span>Workspace</span>
          <ChevronRight size={13} />
          <b>Overview</b>
        </div>
        <header className="dashboard-header">
          <div>
            <h1>Service overview</h1>
            <p>Monitor service health and respond to active incidents.</p>
          </div>
          <div className="dashboard-actions">
            <button
              className="outline-action"
              onClick={() => setModal("new-service")}
            >
              <Plus size={16} />
              Add service
            </button>
            <button
              className="primary-action"
              onClick={() => setModal("new-incident")}
            >
              <Plus size={16} />
              Log incident
            </button>
          </div>
        </header>
        <section className="system-banner">
          <div>
            <p>
              <i />
              System status
            </p>
            <h2>{headline}</h2>
            <span>{detail}</span>
          </div>
          <svg viewBox="0 0 330 90" aria-hidden="true">
            <path
              className="grid-line"
              d="M0 17H330M0 38H330M0 59H330M25 0V80M55 0V80M85 0V80M115 0V80M145 0V80M175 0V80M205 0V80M235 0V80M265 0V80M295 0V80"
            />
            <path
              className="pulse-line"
              d="M0 58H48l19-13 20 9 20-15 19 9h24l16-29 17 51 20-47 15 30h41l15-10 20 8h33"
            />
            <circle cx="183" cy="19" r="4" />
          </svg>
        </section>
        <section className="metric-grid">
          {metrics(services, incidentList).map(
            ({ label, value, note, icon: Icon, tone }) => (
              <article className="metric-card" key={label}>
                <div>
                  <p>{label}</p>
                  <strong>{value}</strong>
                  <small>{note}</small>
                </div>
                <span className={`metric-icon ${tone}`}>
                  <Icon size={16} />
                </span>
              </article>
            ),
          )}
        </section>
        <section className="workspace-grid">
          <article className="workspace-card" id="services">
            <div className="panel-heading">
              <h2>Service health</h2>
              <a href="#services">
                View services <ChevronRight size={15} />
              </a>
            </div>
            <div className="service-filters">
              <label>
                <Search size={15} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search services..."
                />
              </label>
              <div className="filter-select">
                <ListFilter size={14} />
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="">All statuses</option>
                  <option>Operational</option>
                  <option>Degraded</option>
                  <option>Outage</option>
                </select>
              </div>
            </div>
            <div className="service-table">
              <div className="service-row service-table-head">
                <span>Service</span>
                <span>Status</span>
              </div>
              {loading ? (
                <p className="panel-empty">Loading services…</p>
              ) : services.length ? (
                services.map((service) => (
                  <div className="service-row" key={service._id}>
                    <div>
                      <Server size={15} />
                      <Link
                        className="service-detail-link"
                        to={`/services/${service._id}`}
                      >
                        {service.name}
                      </Link>
                      {ownedByUser(service) && (
                        <button onClick={() => setModal(service)}>Edit</button>
                      )}
                    </div>
                    <StatusBadge status={service.status} />
                  </div>
                ))
              ) : (
                <p className="panel-empty">No services found.</p>
              )}
            </div>
          </article>
          <article className="workspace-card" id="incidents">
            <div className="panel-heading">
              <h2>Active incidents</h2>
              <a href="#incidents">
                View all <ChevronRight size={15} />
              </a>
            </div>
            <div className="incident-stack">
              {loading ? (
                <p className="panel-empty">Loading incidents…</p>
              ) : active.length ? (
                active.slice(0, 4).map((incident) => (
                  <div className="incident-item" key={incident._id}>
                    <div className="incident-meta">
                      <StatusBadge status={incident.severity} />
                      <time>
                        {new Date(incident.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                    <Link to={`/incidents/${incident._id}`}>
                      <h3>{incident.title}</h3>
                      <p>
                        {incident.service?.name || "Service"} ·{" "}
                        {incident.status}
                      </p>
                    </Link>
                    <div className="incident-actions">
                      <Link to={`/incidents/${incident._id}`}>
                        <Plus size={14} />
                        Add update
                      </Link>
                      <button onClick={() => resolve(incident._id)}>
                        <Check size={14} />
                        Resolve
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="healthy-empty">
                  <CircleCheck size={22} />
                  <p>No active incidents</p>
                  <small>Everything is running smoothly.</small>
                </div>
              )}
            </div>
          </article>
        </section>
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
    </div>
  );
}
