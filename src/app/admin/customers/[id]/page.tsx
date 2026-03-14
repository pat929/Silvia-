import { getCustomerById } from "@/actions/customers"
import { notFound } from "next/navigation"
import { Card, CardTitle } from "@/components/ui/Card"
import { TechProfileTabs } from "@/components/admin/TechProfileTabs"
import { ServiceTimeline } from "@/components/admin/ServiceTimeline"
import { RequestStatusBadge, UrgencyBadge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const customer = await getCustomerById(id)
  if (!customer) notFound()

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/admin/customers" className="text-gray-400 hover:text-gray-600">
          Customers
        </Link>
        <span className="text-gray-300">/</span>
        <span className="font-medium text-gray-900">{customer.user.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Customer Info */}
        <div className="space-y-4">
          <Card>
            <CardTitle className="mb-4">Customer Info</CardTitle>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-semibold text-gray-400 uppercase">Name</dt>
                <dd className="text-sm text-gray-900 mt-0.5">{customer.user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-gray-400 uppercase">Email</dt>
                <dd className="text-sm text-gray-900 mt-0.5">{customer.user.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-gray-400 uppercase">Phone</dt>
                <dd className="text-sm text-gray-900 mt-0.5">{customer.user.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-gray-400 uppercase">Address</dt>
                <dd className="text-sm text-gray-900 mt-0.5">{customer.address ?? "—"}</dd>
              </div>
              {customer.notes && (
                <div>
                  <dt className="text-xs font-semibold text-gray-400 uppercase">Notes</dt>
                  <dd className="text-sm text-gray-900 mt-0.5">{customer.notes}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-semibold text-gray-400 uppercase">Customer Since</dt>
                <dd className="text-sm text-gray-900 mt-0.5">{formatDateShort(customer.user.createdAt)}</dd>
              </div>
            </dl>
          </Card>

          {/* Service Requests */}
          <Card>
            <CardTitle className="mb-4">Service Requests</CardTitle>
            {customer.serviceRequests.length === 0 ? (
              <p className="text-sm text-gray-500">No service requests.</p>
            ) : (
              <ul className="space-y-3">
                {customer.serviceRequests.slice(0, 5).map((req) => (
                  <li key={req.id}>
                    <p className="text-xs text-gray-600 line-clamp-2">{req.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <RequestStatusBadge status={req.status} />
                      <UrgencyBadge urgency={req.urgency} />
                      <span className="text-xs text-gray-400">{formatDateShort(req.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3">
              <Link href="/admin/requests" className="text-xs text-blue-600 hover:underline">
                View all requests →
              </Link>
            </div>
          </Card>
        </div>

        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tech Profile */}
          <Card>
            <CardTitle className="mb-4">Digital Tech Profile</CardTitle>
            <TechProfileTabs
              customerId={customer.id}
              devices={customer.devices}
              smartHomeDevices={customer.smartHomeDevices}
              networkSetup={customer.networkSetup}
            />
          </Card>

          {/* Service Timeline */}
          <Card>
            <ServiceTimeline customerId={customer.id} records={customer.serviceRecords} />
          </Card>
        </div>
      </div>
    </div>
  )
}
