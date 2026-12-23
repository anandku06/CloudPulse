import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Bell,
  Check,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  Plus,
  Server,
  Trash2,
  Wrench,
} from "lucide-react";
import { service as getService, deleteService } from "../api/service.api";
import { message, toast } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ServiceModal from "../components/ServiceModal";
import IncidentModal from "../components/IncidentModal";

const formatUTC = (value) =>
  `${new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })} UTC`;

function getSafeEndpoint(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getService(id);
      setData(response.data.data);
    } catch (requestError) {
      setError(message(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <p className="p-8 muted">Loading service…</p>;
  if (error || !data?.service) {
    return (
      <main className="service-load-error">
        <p>{error || "Service not found."}</p>
        <Link to="/dashboard">Back to services</Link>
      </main>
    );
  }

  const { service, incidents } = data;
  const serviceOwner = service.createdBy;
  const isOwner =
    String(serviceOwner?._id || serviceOwner) === String(user?.id || user?._id);
  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "Resolved",
  );
  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "Resolved",
  );
  const endpointUrl = getSafeEndpoint(service.endpointUrl);
  const statusTone =
    service.status === "Outage"
      ? "outage"
      : service.status === "Degraded"
        ? "degraded"
        : "operational";
  const statusMessage =
    service.status === "Outage"
      ? `${service.name} is experiencing an outage`
      : service.status === "Degraded"
        ? `${service.name} is experiencing degraded performance`
        : `${service.name} is operating normally`;

  const remove = async () => {
    if (
      !window.confirm(
        `Delete ${service.name}? This also removes its incidents.`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await deleteService(service._id);
      toast.success("Service deleted");
      navigate("/dashboard");
    } catch (requestError) {
      toast.error(message(requestError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`dashboard-shell${user ? "" : " service-public-shell"}`}>
      {user && (
        <aside className="dashboard-sidebar">
          <Link to="/dashboard" className="dashboard-brand">
            <span className="brand-mark">
              <Activity size={20} />
            </span>
            <span>CloudPulse</span>
          </Link>
          <p className="sidebar-label">Workspace</p>
          <nav className="sidebar-nav">
            <Link to="/dashboard">
              <LayoutGrid size={16} />
              Overview
            </Link>
            <Link className="active" to="/dashboard#services">
              <Server size={16} />
              Services
            </Link>
            <Link to="/dashboard#incidents">
              <Bell size={16} />
              Incidents
            </Link>
          </nav>
          <div className="sidebar-divider" />
          <Link className="sidebar-public" to="/">
            <ChevronRight size={15} />
            Public status
          </Link>
          <div className="sidebar-profile">
            <span className="profile-icon">
              {user?.name?.slice(0, 1) || "U"}
            </span>
            <div>
              <strong>{user?.name || "Workspace user"}</strong>
              <small>Engineering</small>
            </div>
            <button onClick={logout} title="Log out">
              ↗
            </button>
          </div>
        </aside>
      )}

      <main className="dashboard-main service-detail-page">
        <div className="dashboard-breadcrumb">
          {user ? <span>Workspace</span> : <Link to="/">Public status</Link>}
          <ChevronRight size={13} />
          <Link to="/dashboard#services">Services</Link>
          <ChevronRight size={13} />
          <b>{service.name}</b>
        </div>

        <header className="dashboard-header service-detail-header">
          <div>
            <p className="service-kicker">Service</p>
            <h1>{service.name}</h1>
            <p>
              {service.description ||
                "No description has been added for this service."}
            </p>
          </div>
          {isOwner && (
            <div className="dashboard-actions">
              <button
                className="outline-action"
                onClick={() => setModal("edit")}
              >
                <Wrench size={15} />
                Edit service
              </button>
              <button
                className="primary-action"
                onClick={() => setModal("incident")}
              >
                <Plus size={16} />
                Log incident
              </button>
            </div>
          )}
        </header>

        <section className={`service-status-alert ${statusTone}`}>
          <span className="service-alert-icon">
            {service.status === "Operational" ? (
              <Check size={17} />
            ) : (
              <AlertTriangle size={17} />
            )}
          </span>
          <div>
            <strong>{statusMessage}</strong>
            <p>
              {activeIncidents.length
                ? `Linked to ${activeIncidents.length} open ${activeIncidents.length === 1 ? "incident" : "incidents"}.`
                : "There are no open incidents linked to this service."}
            </p>
          </div>
          <StatusBadge status={service.status} />
        </section>

        <section className="service-detail-layout">
          <div className="service-incident-sections">
            <article className="workspace-card service-incidents-card">
              <div className="panel-heading">
                <h2>
                  Active incidents{" "}
                  <span className="service-count">
                    {activeIncidents.length}
                  </span>
                </h2>
                <span>Latest first</span>
              </div>
              {activeIncidents.length ? (
                <div className="service-active-list">
                  {activeIncidents.map((incident) => {
                    const latestUpdate =
                      incident.updates?.[incident.updates.length - 1];
                    return (
                      <article
                        className="service-active-incident"
                        key={incident._id}
                      >
                        <div className="service-incident-labels">
                          <span>
                            INC-{incident._id.slice(-4).toUpperCase()}
                          </span>
                          <StatusBadge status={incident.severity} />
                          <StatusBadge status={incident.status} />
                        </div>
                        <Link
                          to={`/incidents/${incident._id}`}
                          className="service-incident-title"
                        >
                          {incident.title}
                          <ChevronRight size={15} />
                        </Link>
                        <p className="service-latest-update">
                          <b>
                            {latestUpdate ? "Latest update" : "Opened"} ·{" "}
                            {formatUTC(
                              latestUpdate?.createdAt || incident.createdAt,
                            )}
                          </b>
                          <span>
                            {latestUpdate?.message || incident.description}
                          </span>
                        </p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="service-no-incidents">
                  <Check size={18} />
                  <span>No active incidents for this service.</span>
                </div>
              )}
            </article>

            <article className="workspace-card service-incidents-card">
              <div className="panel-heading">
                <h2>Resolved incidents</h2>
                <span>{resolvedIncidents.length} recent</span>
              </div>
              {resolvedIncidents.length ? (
                <div className="service-resolved-list">
                  {resolvedIncidents.map((incident) => (
                    <Link
                      className="service-resolved-incident"
                      to={`/incidents/${incident._id}`}
                      key={incident._id}
                    >
                      <span>
                        <b>{incident.title}</b>
                        <small>
                          {formatUTC(
                            incident.resolvedAt ||
                              incident.updatedAt ||
                              incident.createdAt,
                          )}
                        </small>
                      </span>
                      <StatusBadge status="Resolved" />
                      <ChevronRight size={15} />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="service-history-empty">
                  No incidents have been resolved yet.
                </p>
              )}
            </article>
          </div>

          <aside className="service-details-column">
            <article className="workspace-card service-details-card">
              <h2>Service details</h2>
              <div className="service-detail-field">
                <span>Owner</span>
                <b>
                  {serviceOwner?.name ||
                    (isOwner ? user?.name : "Workspace owner")}
                </b>
              </div>
              <div className="service-detail-field">
                <span>Endpoint URL</span>
                {endpointUrl ? (
                  <a href={endpointUrl} target="_blank" rel="noreferrer">
                    {service.endpointUrl}
                    <ExternalLink size={12} />
                  </a>
                ) : (
                  <b>{service.endpointUrl || "Not configured"}</b>
                )}
              </div>
              <div className="service-sync-note">
                <div className="service-sync-heading">
                  <Check size={14} />
                  <b>Automatic status sync</b>
                </div>
                <p>
                  Resolving the last open incident restores this service to
                  Operational.
                </p>
              </div>
            </article>
            {isOwner && (
              <article className="workspace-card service-manage-card">
                <h2>Manage service</h2>
                <p>
                  Remove {service.name} and its incident history from this
                  workspace.
                </p>
                <button
                  className="service-delete-button"
                  disabled={busy}
                  onClick={remove}
                >
                  <Trash2 size={14} />
                  {busy ? "Deleting…" : "Delete service"}
                </button>
              </article>
            )}
          </aside>
        </section>
      </main>
      {modal === "edit" && (
        <ServiceModal
          service={service}
          onClose={() => setModal("")}
          onSaved={() => {
            setModal("");
            load();
          }}
        />
      )}
      {modal === "incident" && (
        <IncidentModal
          services={[service]}
          onClose={() => setModal("")}
          onSaved={() => {
            setModal("");
            load();
          }}
        />
      )}
    </div>
  );
}
