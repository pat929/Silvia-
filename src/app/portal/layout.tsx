import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PortalNav } from "@/components/portal/PortalNav"

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session || session.user.role !== "CUSTOMER") {
    redirect("/login")
  }

  return (
    <div className="min-h-screen">
      <PortalNav userName={session.user.name} />
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
