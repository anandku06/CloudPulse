import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  LayoutGrid,
  MessageSquare,
  Plus,
  Server,
} from "lucide-react";
import { incident, addUpdate } from "../api/incident.api";
import { message, toast } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [data, setData] = useState();
  const [form, setForm] = useState({ message: "", status: "" });
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState("");
  const load = async () => {
    setLoadError("");
    try {
      const response = await incident(id);
      setData(response.data.data);
    } catch (error) {
      setLoadError(message(error));
    }
  };
  useEffect(() => {
    load();
  }, [id]);
  const submit = async (event, forcedStatus) => {
    event?.preventDefault();
    setBusy(true);
    try {
      await addUpdate(id, {
        message:
          forcedStatus === "Resolved"
            ? "Incident resolved from incident detail."
            : form.message,
        status: forcedStatus || form.status || undefined,
      });
      toast.success(
        forcedStatus === "Resolved" ? "Incident resolved" : "Update posted",
      );
      setForm({ message: "", status: "" });
      load();
    } catch (error) {
      toast.error(message(error));
    } finally {
      setBusy(false);
    }
  };
  if (!data && loadError)
    return (
      <main className="incident-load-error">
        <p>{loadError}</p>
        <Link to="/">Back to public status</Link>
      </main>
    );
  if (!data) return <p className="p-6 muted">Loading incident…</p>;
  const isResolved = data.status === "Resolved";
  const serviceStatus = data.service?.status || "Operational";
  return (
    <div className={`dashboard-shell${user ? "" : " incident-public-shell"}`}>
      {user && (
        <>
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
              <Link to="/dashboard#services">
                <Server size={16} />
                Services
              </Link>
              <Link className="active" to="/dashboard#incidents">
                <Bell size={16} />
                Incidents <b>1</b>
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
        </>
      )}
      <main className="dashboard-main incident-page">
        <div className="dashboard-breadcrumb">
          {user ? (
            <>
              <span>Workspace</span>
              <ChevronRight size={13} />
              <Link to="/dashboard#incidents">Incidents</Link>
              <ChevronRight size={13} />
            </>
          ) : (
            <>
              <Link to="/">Public status</Link>
              <ChevronRight size={13} />
            </>
          )}
          <b>INC-{id.slice(-4).toUpperCase()}</b>
        </div>
        <header className="incident-header">
          <div>
            <p>Incident / INC-{id.slice(-4).toUpperCase()}</p>
            <h1>{data.title}</h1>
            <span>
              {data.service?.name || "Service"} · Opened{" "}
              {new Date(data.createdAt).toLocaleString()}
            </span>
          </div>
          {user && !isResolved && (
            <button
              className="outline-action resolve-header"
              disabled={busy}
              onClick={(event) => submit(event, "Resolved")}
            >
              <Check size={15} />
              Resolve incident
            </button>
          )}
        </header>
        <section className={`incident-alert ${isResolved ? "resolved" : ""}`}>
          <CircleAlert size={19} />
          <div>
            <strong>
              {data.service?.name || "Service"}{" "}
              {isResolved ? "resolved" : "incident"}
            </strong>
            <p>
              {isResolved
                ? "This incident has been resolved."
                : data.description}
            </p>
          </div>
        </section>
        <section className="incident-layout">
          <div className="incident-content">
            {user && (
              <article className="workspace-card update-composer">
                <h2>Post an update</h2>
                <p>
                  Describe what changed so the team knows what to expect next.
                </p>
                <form onSubmit={submit}>
                  <textarea
                    required
                    value={form.message}
                    onChange={(event) =>
                      setForm({ ...form, message: event.target.value })
                    }
                    placeholder="Write an update..."
                  />
                  <div className="composer-foot">
                    <small>Updates are timestamped automatically.</small>
                    <div>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          setForm({ ...form, status: event.target.value })
                        }
                      >
                        <option value="">Keep status</option>
                        {["Investigating", "Identified", "Resolved"].map(
                          (status) => (
                            <option key={status}>{status}</option>
                          ),
                        )}
                      </select>
                      <button className="primary-action" disabled={busy}>
                        {busy ? "Publishing…" : "Publish update"}
                      </button>
                    </div>
                  </div>
                </form>
              </article>
            )}
            <article className="workspace-card timeline-card">
              <div className="panel-heading">
                <h2>Incident timeline</h2>
                <span>Latest first</span>
              </div>
              <div className="timeline-list">
                {data.updates?.length ? (
                  [...data.updates].reverse().map((update, index) => (
                    <div
                      className="timeline-entry"
                      key={`${update.createdAt}-${index}`}
                    >
                      <span className="timeline-icon">
                        {index === 0 ? (
                          <MessageSquare size={14} />
                        ) : (
                          <Clock3 size={14} />
                        )}
                      </span>
                      <div>
                        <h3>{update.status || data.status} update</h3>
                        <p>{update.message}</p>
                      </div>
                      <time>
                        {new Date(update.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                  ))
                ) : (
                  <div className="timeline-entry">
                    <span className="timeline-icon">
                      <Plus size={14} />
                    </span>
                    <div>
                      <h3>Incident opened</h3>
                      <p>
                        This incident was logged for{" "}
                        {data.service?.name || "the affected service"}.
                      </p>
                    </div>
                    <time>
                      {new Date(data.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                )}
              </div>
            </article>
          </div>
          <aside className="incident-detail-column">
            <article className="workspace-card detail-card">
              <h2>Incident details</h2>
              <div className="detail-row">
                <span>Status</span>
                <StatusBadge status={data.status} />
              </div>
              <div className="detail-row">
                <span>Severity</span>
                <StatusBadge status={data.severity} />
              </div>
              <div className="detail-row">
                <span>Affected service</span>
                <b>{data.service?.name || "—"}</b>
              </div>
              <div className="detail-row">
                <span>Service status</span>
                <StatusBadge status={serviceStatus} />
              </div>
              {user && (
                <div className="status-sync">
                  <Check size={14} />
                  <div>
                    <b>Status sync is automatic</b>
                    <p>
                      Resolving this incident restores the service to
                      Operational only if no other open incidents remain.
                    </p>
                  </div>
                </div>
              )}
            </article>
            <article className="workspace-card detail-card">
              <h2>Description</h2>
              <p className="description-copy">{data.description}</p>
            </article>
            <button
              className="back-dashboard"
              onClick={() => navigate(user ? "/dashboard" : "/")}
            >
              {user ? "Back to dashboard" : "Back to public status"}
            </button>
          </aside>
        </section>
      </main>
    </div>
  );
}
