import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { getServiceRequests } from "@/actions/serviceRequests"
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import Link from "next/link"

export default async function PortalRequestsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const requests = await getServiceRequests()

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Service Requests</h1>
          <p className="text-gray-500 mt-1">Track your service requests and their status.</p>
        </div>
        <Link href="/portal/requests/new">
          <Button>+ New Request</Button>
        </Link>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No service requests yet"
          description="Submit a request when you need help with your home tech."
          action={
            <Link href="/portal/requests/new">
              <Button>Submit a Request</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div key={req.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 line-clamp-2">{req.description}</p>
                  {req.preferredDate && (
                    <p className="text-xs text-gray-500 mt-1">
                      Preferred: {formatDateShort(req.preferredDate)}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    Submitted {formatDateShort(req.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <RequestStatusBadge status={req.status} />
                  <UrgencyBadge urgency={req.urgency} />
                </div>
              </div>
              {req.adminNotes && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Note from Silvia</p>
                  <p className="text-sm text-gray-700">{req.adminNotes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
