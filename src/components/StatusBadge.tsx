import {
  resolveStatusMeta,
  type CustomStatusDefinition,
  type ProjectStatus,
} from "@/lib/types";

export function StatusBadge({
  status,
  customStatuses,
}: {
  status: ProjectStatus;
  customStatuses?: CustomStatusDefinition[];
}) {
  const meta = resolveStatusMeta(status, customStatuses);
  return (
    <span className={`status-badge status-${meta.tone}`}>
      <span className="status-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
