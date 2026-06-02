/**
 * IT Service Desk — vertical-themed mock content.
 *
 * Surfaces the "agent step-up" and "internal KB" patterns from
 * the helpdesk use case. Mocked data only; real ticket actions
 * would route through the resource server pattern (PRD §3).
 */
export function HelpdeskContent() {
  const tickets = [
    {
      id: "INC-44218",
      title: "VPN drops every 30 minutes",
      assignee: "morgan.lee",
      priority: "P2",
      sla: "2h 14m",
      status: "open",
    },
    {
      id: "INC-44217",
      title: "MFA prompt loop after laptop refresh",
      assignee: "ada.patel",
      priority: "P1",
      sla: "47m",
      status: "in progress",
    },
    {
      id: "INC-44215",
      title: "SAML SP cert rotation request — App4",
      assignee: "morgan.lee",
      priority: "P3",
      sla: "1d 6h",
      status: "open",
    },
    {
      id: "INC-44210",
      title: "SCIM deprovision didn't fire on offboarding",
      assignee: "kai.wong",
      priority: "P1",
      sla: "expired",
      status: "blocked",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="surface p-5 lg:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--vertical-muted)" }}>
            Agent queue · IAM team
          </p>
          <span className="chip">{tickets.length} active</span>
        </div>
        <table className="w-full text-sm">
          <thead className="text-xs" style={{ color: "var(--vertical-muted)" }}>
            <tr>
              <th className="text-left font-normal py-2">Ticket</th>
              <th className="text-left font-normal py-2">Assignee</th>
              <th className="text-left font-normal py-2">Priority</th>
              <th className="text-left font-normal py-2">SLA</th>
              <th className="text-left font-normal py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} style={{ borderTop: "1px solid var(--vertical-border)" }}>
                <td className="py-2.5">
                  <div className="font-mono text-xs" style={{ color: "var(--vertical-muted)" }}>
                    {t.id}
                  </div>
                  <div>{t.title}</div>
                </td>
                <td className="py-2.5">{t.assignee}</td>
                <td className="py-2.5">{t.priority}</td>
                <td
                  className="py-2.5"
                  style={{
                    color:
                      t.sla === "expired"
                        ? "var(--color-okta-orange-300)"
                        : "var(--vertical-fg)",
                  }}
                >
                  {t.sla}
                </td>
                <td className="py-2.5">{t.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="surface p-5">
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--vertical-muted)" }}>
          Knowledge base
        </p>
        <ul className="space-y-3 text-sm">
          {[
            "Resetting Okta Verify on a new device",
            "MFA enrollment flows by population",
            "SAML SP cert rotation runbook",
            "SCIM deprovisioning troubleshooting",
            "Universal Logout response checklist",
          ].map((title) => (
            <li
              key={title}
              className="flex items-center justify-between gap-2 py-1"
              style={{ borderBottom: "1px dashed var(--vertical-border)" }}
            >
              <span>{title}</span>
              <span style={{ color: "var(--vertical-accent)" }}>→</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
