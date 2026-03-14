import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { Card, CardTitle } from "@/components/ui/Card"
import { TechProfileTabs } from "@/components/admin/TechProfileTabs"

export default async function PortalProfilePage() {
  const session = await auth()
  if (!session) redirect("/login")

  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
    include: {
      user: true,
      devices: { orderBy: { createdAt: "asc" } },
      smartHomeDevices: { orderBy: { createdAt: "asc" } },
      networkSetup: true,
    },
  })

  if (!customer) redirect("/login")

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Tech Profile</h1>
        <p className="text-gray-500 mt-1">Your devices, smart home systems, and network setup.</p>
      </div>

      {/* Personal info (read-only) */}
      <Card>
        <CardTitle className="mb-4">Contact Information</CardTitle>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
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
          {customer.address && (
            <div className="col-span-2">
              <dt className="text-xs font-semibold text-gray-400 uppercase">Address</dt>
              <dd className="text-sm text-gray-900 mt-0.5">{customer.address}</dd>
            </div>
          )}
        </dl>
        <p className="text-xs text-gray-400 mt-4">
          To update your contact information, please contact your Silvia technician.
        </p>
      </Card>

      {/* Tech profile tabs */}
      <Card>
        <CardTitle className="mb-4">Tech Profile</CardTitle>
        <TechProfileTabs
          customerId={customer.id}
          devices={customer.devices}
          smartHomeDevices={customer.smartHomeDevices}
          networkSetup={customer.networkSetup}
        />
      </Card>
    </div>
  )
}
