export default function StatusBadge({ status }) {
  const colors = {
    Operational: "bg-emerald-400/15 text-emerald-300",
    Degraded: "bg-amber-400/15 text-amber-300",
    Outage: "bg-red-400/15 text-red-300",
    Critical: "bg-red-400/15 text-red-300",
    Resolved: "bg-emerald-400/15 text-emerald-300",
    Investigating: "bg-amber-400/15 text-amber-300",
    Identified: "bg-blue-400/15 text-blue-300",
  };
  return (
    <span
      data-status={status}
      className={`inline-flex w-fit shrink-0 self-start whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${colors[status] || "bg-slate-700 text-slate-200"}`}
    >
      {status}
    </span>
  );
}
