import { BankingContent } from "./BankingContent";
import { HelpdeskContent } from "./HelpdeskContent";
import { TrainingContent } from "./TrainingContent";
import { GenericContent } from "./GenericContent";
import type { UseCaseId } from "@/lib/use-cases";

/**
 * Use-case content router.
 *
 * Each use case maps to a content module that renders the
 * vertical-themed business UI for the app slot. New use cases
 * register here; the rest of the app is unchanged.
 */
export function UseCaseContent({ useCase }: { useCase: UseCaseId }) {
  switch (useCase) {
    case "banking":
      return <BankingContent />;
    case "helpdesk":
      return <HelpdeskContent />;
    case "training":
      return <TrainingContent />;
    default:
      return <GenericContent useCase={useCase} />;
  }
}
