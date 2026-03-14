"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function getSessionCustomer() {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")
  const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
  if (!customer) throw new Error("No customer profile found")
  return { session, customer }
}

export async function getServiceRequests(status?: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  if (session.user.role === "ADMIN") {
    return prisma.serviceRequest.findMany({
      where: status ? { status } : {},
      include: { customer: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
    })
  }

  const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
  if (!customer) return []

  return prisma.serviceRequest.findMany({
    where: { customerId: customer.id },
    orderBy: { createdAt: "desc" },
  })
}

export async function getServiceRequestsByCustomer(customerId: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  if (session.user.role !== "ADMIN") {
    const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
    if (!customer || customer.id !== customerId) throw new Error("Unauthorized")
  }

  return prisma.serviceRequest.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
  })
}

export async function createServiceRequest(data: {
  description: string
  preferredDate?: string
  urgency?: string
}) {
  const { customer } = await getSessionCustomer()

  await prisma.serviceRequest.create({
    data: {
      customerId: customer.id,
      description: data.description,
      preferredDate: data.preferredDate ? new Date(data.preferredDate) : null,
      urgency: data.urgency ?? "MEDIUM",
      status: "PENDING",
    },
  })

  revalidatePath("/portal/requests")
  revalidatePath("/admin/requests")
  return { success: true as const }
}

export async function updateServiceRequestStatus(
  id: string,
  status: string,
  adminNotes?: string
) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized")

  await prisma.serviceRequest.update({
    where: { id },
    data: { status, adminNotes },
  })

  revalidatePath("/admin/requests")
  return { success: true as const }
}
