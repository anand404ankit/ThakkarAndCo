import { CLIENT_STATUS_LABELS, type ClientStatus } from "@/lib/clients/constants";

const styles: Record<ClientStatus, string> = {
  active: "bg-green-50 text-green-800 ring-green-200",
  draft: "bg-amber-50 text-amber-800 ring-amber-200",
  inactive: "bg-stone-100 text-stone-600 ring-stone-200",
};

export function StatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
    >
      {CLIENT_STATUS_LABELS[status]}
    </span>
  );
}
