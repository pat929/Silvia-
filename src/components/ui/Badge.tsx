import { URGENCY_LEVELS, REQUEST_STATUSES, SERVICE_STATUSES } from "@/lib/constants"

interface BadgeProps {
  label: string
  color: string
}

export function Badge({ label, color }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
      {label}
    </span>
  )
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const config = URGENCY_LEVELS.find((u) => u.value === urgency) ?? {
    label: urgency,
    color: "bg-gray-100 text-gray-700",
  }
  return <Badge label={config.label} color={config.color} />
}

export function RequestStatusBadge({ status }: { status: string }) {
  const config = REQUEST_STATUSES.find((s) => s.value === status) ?? {
    label: status,
    color: "bg-gray-100 text-gray-700",
  }
  return <Badge label={config.label} color={config.color} />
}

export function ServiceStatusBadge({ status }: { status: string }) {
  const config = SERVICE_STATUSES.find((s) => s.value === status) ?? {
    label: status,
    color: "bg-gray-100 text-gray-700",
  }
  return <Badge label={config.label} color={config.color} />
}
