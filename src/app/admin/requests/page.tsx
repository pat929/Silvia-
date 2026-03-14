import { getServiceRequests } from "@/actions/serviceRequests"
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"
import { ServiceRequestDetail } from "@/components/admin/ServiceRequestDetail"
import { REQUEST_STATUSES } from "@/lib/constants"

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; selected?: string }>
}) {
  const { status, selected } = await searchParams
  const requests = await getServiceRequests(status)

  type RequestWithCustomer = (typeof requests)[number]
  const selectedRequest = selected
    ? (requests as RequestWithCustomer[]).find((r) => r.id === selected)
    : null

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Service Requests</h1>

      {/* Status filter tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        <Link
          href="/admin/requests"
          className={`px-4 py-2.5 text-sm font-medium rounded-t-lg -mb-px border-b-2 ${
            !status ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          All
        </Link>
        {REQUEST_STATUSES.map((s) => (
          <Link
            key={s.value}
            href={`/admin/requests?status=${s.value}`}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg -mb-px border-b-2 ${
              status === s.value
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Request list */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {requests.length === 0 ? (
              <div className="py-12 text-center text-gray-500 text-sm">
                No requests{status ? ` with status "${status}"` : ""}.
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {(requests as RequestWithCustomer[]).map((req) => (
                  <li key={req.id}>
                    <Link
                      href={`/admin/requests?${status ? `status=${status}&` : ""}selected=${req.id}`}
                      className={`flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors ${
                        selected === req.id ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-gray-900">
                            {"customer" in req ? (req as any).customer?.user?.name : "Unknown"}
                          </p>
                          <UrgencyBadge urgency={req.urgency} />
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{req.description}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDateShort(req.createdAt)}</p>
                      </div>
                      <RequestStatusBadge status={req.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-2">
          {selectedRequest ? (
            <ServiceRequestDetail request={selectedRequest as any} />
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center">
              <p className="text-sm text-gray-500">Select a request to view details and update status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
