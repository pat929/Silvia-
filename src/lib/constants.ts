export const ARTICLE_CATEGORIES = [
  "How-To Guides",
  "Troubleshooting",
  "Tips & Tricks",
  "Product Recommendations",
] as const

export const DEVICE_CATEGORIES = [
  { value: "COMPUTER", label: "Computer / Laptop" },
  { value: "PHONE", label: "Phone" },
  { value: "TV", label: "TV / Display" },
  { value: "TABLET", label: "Tablet" },
  { value: "OTHER", label: "Other" },
] as const

export const SMART_HOME_TYPES = [
  "hub",
  "thermostat",
  "camera",
  "doorbell",
  "lock",
  "light",
  "speaker",
  "sensor",
  "plug",
  "other",
] as const

export const URGENCY_LEVELS = [
  { value: "LOW", label: "Low", color: "bg-gray-100 text-gray-700" },
  { value: "MEDIUM", label: "Medium", color: "bg-yellow-100 text-yellow-700" },
  { value: "HIGH", label: "High", color: "bg-orange-100 text-orange-700" },
  { value: "URGENT", label: "Urgent", color: "bg-red-100 text-red-700" },
] as const

export const REQUEST_STATUSES = [
  { value: "PENDING", label: "Pending", color: "bg-yellow-100 text-yellow-700" },
  { value: "SCHEDULED", label: "Scheduled", color: "bg-blue-100 text-blue-700" },
  { value: "IN_PROGRESS", label: "In Progress", color: "bg-purple-100 text-purple-700" },
  { value: "COMPLETED", label: "Completed", color: "bg-green-100 text-green-700" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-gray-100 text-gray-500" },
] as const

export const SERVICE_STATUSES = [
  { value: "SCHEDULED", label: "Scheduled", color: "bg-blue-100 text-blue-700" },
  { value: "COMPLETED", label: "Completed", color: "bg-green-100 text-green-700" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-gray-100 text-gray-500" },
] as const
