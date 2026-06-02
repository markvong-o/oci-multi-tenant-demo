import { ManageShell } from "@/components/manage/ManageShell";

/**
 * Manage admin panel route. Body is a client component because
 * every tab edits the live tenant context.
 */
export default function ManagePage() {
  return <ManageShell />;
}
