import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Bell,
  ChevronRight,
  Clock3,
  LayoutGrid,
  Server,
} from "lucide-react";
import { services } from "../api/service.api";
import { incidents } from "../api/incident.api";
import { message } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function PublicStatusPage() {
  const { user, logout } = useAuth();
  const [data, setData] = useState({ services: [], incidents: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([services(), incidents()])
      .then(([serviceResponse, incidentResponse]) =>
        setData({
          services: serviceResponse.data.data,
          incidents: incidentResponse.data.data,
        }),
      )
      .catch((requestError) => setError(message(requestError)))
      .finally(() => setLoading(false));
  }, []);

  const operational = data.services.filter(
    (service) => service.status === "Operational",
  ).length;
  const activeIncidentCount = data.incidents.filter(
    (incident) => incident.status !== "Resolved",
  ).length;
  const outage = data.services.some((service) => service.status === "Outage");
  const degraded = data.services.some(
    (service) => service.status === "Degraded",
  );
  const headline = outage
    ? "Service disruption"
    : degraded
      ? "Partial service degradation"
      : "All systems operational";
  const outageNames = data.services
    .filter((service) => service.status === "Outage")
    .map((service) => service.name);
  const degradedNames = data.services
    .filter((service) => service.status === "Degraded")
    .map((service) => service.name);
  const summary = outage
    ? `${outageNames.join(", ")} ${outageNames.length === 1 ? "is" : "are"} down${degradedNames.length ? `. ${degradedNames.join(", ")} degraded.` : "."}`
    : degraded
      ? `${degradedNames.join(", ")} ${degradedNames.length === 1 ? "is" : "are"} experiencing degraded performance.`
      : "All CloudPulse services are operating normally.";
  const utcTime = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  const incidentTime = (value) => {
    const date = new Date(value);
    const time = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    });
    const today = new Date();
    if (date.toISOString().slice(0, 10) === today.toISOString().slice(0, 10)) {
      return `Today, ${time}`;
    }
    const day = date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    return `${day}, ${time}`;
  };

  return (
    <div className="public-status-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="brand-mark"><Activity size={20} /></span>
          <span>CloudPulse</span>
        </Link>
        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-nav">
          {user && <Link to="/dashboard"><LayoutGrid size={16} />Overview</Link>}
          <a href="#services"><Server size={16} />Services</a>
          <a href="#incidents">
            <Bell size={16} />Incidents
            {activeIncidentCount > 0 && <b>{activeIncidentCount}</b>}
          </a>
        </nav>
        <div className="sidebar-divider" />
        <Link className="sidebar-public active" to="/" aria-current="page">
          <ChevronRight size={15} />Public status
        </Link>
        <div className="sidebar-profile">
          <span className="profile-icon">
            {user?.name?.slice(0, 1) || <Activity size={14} />}
          </span>
          <div>
            <strong>{user?.name || "Public status"}</strong>
            <small>{user ? "Engineering" : "CloudPulse"}</small>
          </div>
          {user ? (
            <button onClick={logout} title="Log out">↗</button>
          ) : (
            <Link className="public-sidebar-login" to="/login">Log in</Link>
          )}
        </div>
      </aside>

      <div className="public-status-main">
        <header className="public-mobile-navbar">
          <Link to="/" className="dashboard-brand">
            <span className="brand-mark"><Activity size={19} /></span>
            <span>CloudPulse</span>
          </Link>
          {user ? (
            <Link className="public-mobile-action" to="/dashboard">Dashboard</Link>
          ) : (
            <Link className="public-mobile-action" to="/login">Log in</Link>
          )}
        </header>
        <main className="public-status-page">
          <div className="public-content">
            <section className="public-banner" id="overview">
              <div>
                <p><i />Current system status</p>
                <h1>{headline}</h1>
                <span>{summary}</span>
                <small><Clock3 size={13} />Last updated today at {utcTime} UTC</small>
              </div>
              <svg viewBox="0 0 230 120" aria-hidden="true">
                <circle cx="130" cy="58" r="49" />
                <circle cx="130" cy="58" r="35" />
                <path d="M8 58h68l12-19 10 28 13-42 13 35 15-18 11 16 20-31 10 31h42" />
                <circle className="alert-dot" cx="111" cy="25" r="4" />
                <circle className="end-dot" cx="187" cy="45" r="3" />
              </svg>
            </section>

            {loading ? (
              <p className="public-empty">Loading public status…</p>
            ) : error ? (
              <p className="public-error">{error}</p>
            ) : (
              <>
                <section className="public-section" id="services">
                  <div className="public-heading">
                    <h2>Service status</h2>
                    <span>{operational} of {data.services.length} operational</span>
                  </div>
                  <div className="public-list">
                    {data.services.length ? data.services.map((service) => (
                      <div className="public-row" key={service._id}>
                        <div>
                          <Server size={15} />
                          <Link className="public-incident-link" to={`/services/${service._id}`}>
                            {service.name}
                          </Link>
                        </div>
                        <StatusBadge status={service.status} />
                      </div>
                    )) : <p className="public-empty">No services published.</p>}
                  </div>
                </section>

                <section className="public-section" id="incidents">
                  <div className="public-heading">
                    <h2>Recent incidents</h2>
                    <span>Times in UTC</span>
                  </div>
                  <div className="public-list">
                    {data.incidents.length ? data.incidents.slice(0, 8).map((incident) => (
                      <div className="public-row incident-row" key={incident._id}>
                        <div>
                          <Link className="public-incident-link" to={`/incidents/${incident._id}`}>
                            {incident.title}
                          </Link>
                          <small>{incident.service?.name || "Service"} · {incidentTime(incident.createdAt)}</small>
                        </div>
                        <StatusBadge status={incident.status} />
                      </div>
                    )) : <p className="public-empty">No incidents reported.</p>}
                  </div>
                </section>
              </>
            )}
          </div>
          <footer className="public-footer">
            <b>CloudPulse</b>
            <span>Public service status</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
