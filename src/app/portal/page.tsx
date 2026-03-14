import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { Card, CardTitle } from "@/components/ui/Card"
import { ServiceStatusBadge, RequestStatusBadge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

async function getPortalHomeData(userId: string) {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    include: {
      serviceRecords: { orderBy: { date: "desc" }, take: 3 },
      serviceRequests: {
        where: { status: { in: ["PENDING", "SCHEDULED", "IN_PROGRESS"] } },
        orderBy: { createdAt: "desc" },
      },
    },
  })
  return customer
}

export default async function PortalHomePage() {
  const session = await auth()
  if (!session) redirect("/login")

  const customer = await getPortalHomeData(session.user.id)
  if (!customer) redirect("/login")

  const openRequestCount = customer.serviceRequests.length
  const deviceSummary = await prisma.device.count({ where: { customerId: customer.id } })

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {session.user.name.split(" ")[0]}!
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your home tech profile.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-gray-500">Tracked Devices</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{deviceSummary}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Open Requests</p>
          <p className={`mt-1 text-3xl font-bold ${openRequestCount > 0 ? "text-orange-600" : "text-gray-900"}`}>
            {openRequestCount}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Service Visits</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{customer.serviceRecords.length}</p>
        </Card>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link href="/portal/requests/new">
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">Request Service</p>
                  <p className="text-xs text-gray-500">Submit a new service request</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link href="/portal/profile">
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">View Tech Profile</p>
                  <p className="text-xs text-gray-500">Your devices, smart home & network</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link href="/portal/library">
            <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">Resource Library</p>
                  <p className="text-xs text-gray-500">Tips, guides & how-tos</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* Recent service history */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <CardTitle>Recent Service History</CardTitle>
          <Link href="/portal/requests" className="text-sm text-blue-600 hover:underline">
            View requests →
          </Link>
        </div>

        {customer.serviceRecords.length === 0 ? (
          <p className="text-sm text-gray-500">No service history yet.</p>
        ) : (
          <ul className="space-y-3">
            {customer.serviceRecords.map((record) => (
              <li key={record.id} className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{record.serviceType}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatDateShort(record.date)}
                    {record.technicianName && ` · ${record.technicianName}`}
                  </p>
                  {record.summary && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{record.summary}</p>
                  )}
                </div>
                <ServiceStatusBadge status={record.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
