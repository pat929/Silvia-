"use client"

import { useState } from "react"
import { updateServiceRequestStatus } from "@/actions/serviceRequests"
import { Button } from "@/components/ui/Button"
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/Badge"
import { formatDate } from "@/lib/utils"
import { REQUEST_STATUSES } from "@/lib/constants"
import Link from "next/link"

interface Request {
  id: string
  description: string
  urgency: string
  status: string
  preferredDate: Date | null
  createdAt: Date
  adminNotes: string | null
  customer: {
    id: string
    user: { name: string; email: string }
  }
}

export function ServiceRequestDetail({ request }: { request: Request }) {
  const [status, setStatus] = useState(request.status)
  const [adminNotes, setAdminNotes] = useState(request.adminNotes ?? "")
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    setLoading(true)
    await updateServiceRequestStatus(request.id, status, adminNotes)
    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-gray-900">{request.customer.user.name}</p>
          <p className="text-sm text-gray-500">{request.customer.user.email}</p>
        </div>
        <Link
          href={`/admin/customers/${request.customer.id}`}
          className="text-xs text-blue-600 hover:underline shrink-0"
        >
          View profile →
        </Link>
      </div>

      <div className="flex gap-2">
        <UrgencyBadge urgency={request.urgency} />
        <RequestStatusBadge status={status} />
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Request</p>
        <p className="text-sm text-gray-900">{request.description}</p>
      </div>

      {request.preferredDate && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Preferred Date</p>
          <p className="text-sm text-gray-900">{formatDate(request.preferredDate)}</p>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Submitted</p>
        <p className="text-sm text-gray-500">{formatDate(request.createdAt)}</p>
      </div>

      <hr className="border-gray-100" />

      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
          Update Status
        </label>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setSaved(false) }}
          className="block w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {REQUEST_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
          Admin Notes
        </label>
        <textarea
          value={adminNotes}
          onChange={(e) => { setAdminNotes(e.target.value); setSaved(false) }}
          rows={3}
          placeholder="Notes visible to admin only…"
          className="block w-full text-sm border border-gray-300 rounded-lg px-3 py-2 resize-none focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <Button onClick={handleSave} disabled={loading} className="w-full justify-center">
        {loading ? "Saving…" : saved ? "Saved ✓" : "Save Changes"}
      </Button>
    </div>
  )
}
