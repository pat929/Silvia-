import { prisma } from "@/lib/prisma"
import { Card, CardTitle } from "@/components/ui/Card"
import { RequestStatusBadge, ServiceStatusBadge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"

async function getDashboardData() {
  const [customerCount, openRequestCount, recentRecords, recentRequests] =
    await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.serviceRequest.count({ where: { status: { in: ["PENDING", "IN_PROGRESS"] } } }),
      prisma.serviceRecord.findMany({
        take: 5,
        orderBy: { date: "desc" },
        include: { customer: { include: { user: true } } },
      }),
      prisma.serviceRequest.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { customer: { include: { user: true } } },
      }),
    ])

  return { customerCount, openRequestCount, recentRecords, recentRequests }
}

export default async function DashboardPage() {
  const { customerCount, openRequestCount, recentRecords, recentRequests } =
    await getDashboardData()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-sm text-gray-500">Total Customers</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{customerCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Open Requests</p>
          <p className="mt-1 text-3xl font-bold text-orange-600">{openRequestCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Recent Services</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{recentRecords.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">New Requests</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{recentRequests.length}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Service Records */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Recent Service Records</CardTitle>
            <Link href="/admin/customers" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {recentRecords.length === 0 ? (
            <p className="text-sm text-gray-500">No service records yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentRecords.map((record) => (
                <li key={record.id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {record.customer.user.name}
                    </p>
                    <p className="text-sm text-gray-500">{record.serviceType}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <ServiceStatusBadge status={record.status} />
                    <p className="mt-1 text-xs text-gray-400">{formatDateShort(record.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent Service Requests */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Recent Service Requests</CardTitle>
            <Link href="/admin/requests" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <p className="text-sm text-gray-500">No service requests yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentRequests.map((req) => (
                <li key={req.id} className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {req.customer.user.name}
                    </p>
                    <p className="text-sm text-gray-500 truncate">{req.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <RequestStatusBadge status={req.status} />
                    <p className="mt-1 text-xs text-gray-400">{formatDateShort(req.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
