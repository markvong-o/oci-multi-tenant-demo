import { getUseCase } from "@/lib/use-cases";
import type { UseCaseId } from "@/lib/use-cases";

/**
 * Fallback content for use cases without a dedicated module yet.
 * Renders the use-case description and showcase surfaces so the
 * Manage panel can reassign any app to any use case without
 * leaving an empty page.
 */
export function GenericContent({ useCase }: { useCase: UseCaseId }) {
  const uc = getUseCase(useCase);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="surface p-5 lg:col-span-2">
        <h3 className="text-lg font-medium mb-2">{uc.label}</h3>
        <p style={{ color: "var(--vertical-muted)" }}>{uc.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {uc.surfaces.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="surface p-5">
        <p
          className="text-xs uppercase tracking-widest mb-3"
          style={{ color: "var(--vertical-muted)" }}
        >
          Auth in flight
        </p>
        <ul className="text-sm space-y-2">
          <li>· id_token validated (sig, aud, exp)</li>
          <li>· access_token attached as Bearer</li>
          <li>· resource server confirmed scopes</li>
          <li>· session registered for SLO</li>
        </ul>
      </div>
    </div>
  );
}
