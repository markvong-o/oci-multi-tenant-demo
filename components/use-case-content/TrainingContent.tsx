/**
 * Learning Platform — vertical-themed mock content.
 *
 * Maps to the PRD's "training" use case. The course list is
 * mocked but the cohort indicator hints at SCIM-driven
 * provisioning (PRD §LCM).
 */
export function TrainingContent() {
  const courses = [
    {
      title: "Okta Identity Engine fundamentals",
      duration: "4h 20m",
      progress: 0.62,
      cohort: "Field SE — May 2026",
    },
    {
      title: "DPoP and proof-of-possession in practice",
      duration: "1h 45m",
      progress: 0.18,
      cohort: "Field SE — May 2026",
    },
    {
      title: "Designing for Universal Logout",
      duration: "55m",
      progress: 1,
      cohort: "Solutions Eng",
    },
    {
      title: "SCIM 2.0 deep dive",
      duration: "2h 10m",
      progress: 0,
      cohort: "Field SE — May 2026",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="surface p-5 lg:col-span-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-medium">Continue learning</h3>
          <span className="chip">SCIM-provisioned cohorts</span>
        </div>
        <p className="text-xs mb-4" style={{ color: "var(--vertical-muted)" }}>
          Your cohort enrollments come from Okta groups via SCIM. Joining the
          group adds courses; leaving removes them on the next sync.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((c) => (
            <article
              key={c.title}
              className="surface-strong p-4 flex flex-col"
            >
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-base font-medium">{c.title}</h4>
                <span className="chip" style={{ fontSize: "0.625rem" }}>
                  {c.duration}
                </span>
              </div>
              <p
                className="text-xs mb-3"
                style={{ color: "var(--vertical-muted)" }}
              >
                Cohort · {c.cohort}
              </p>
              <div
                className="h-1.5 rounded-full mb-2"
                style={{ background: "var(--vertical-border)" }}
              >
                <div
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${Math.round(c.progress * 100)}%`,
                    background: "var(--vertical-accent)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs" style={{ color: "var(--vertical-muted)" }}>
                <span>{Math.round(c.progress * 100)}% complete</span>
                <span>{c.progress === 1 ? "Reviewed" : "Resume"}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
