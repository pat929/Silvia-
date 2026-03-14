"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

function requireAdmin(role: string | undefined) {
  if (role !== "ADMIN") throw new Error("Unauthorized")
}

export async function getServiceRecordsByCustomer(customerId: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  if (session.user.role !== "ADMIN") {
    const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
    if (!customer || customer.id !== customerId) throw new Error("Unauthorized")
  }

  return prisma.serviceRecord.findMany({
    where: { customerId },
    orderBy: { date: "desc" },
  })
}

export async function createServiceRecord(
  customerId: string,
  data: {
    date: Date
    serviceType: string
    technicianName?: string
    summary?: string
    status?: string
  }
) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  await prisma.serviceRecord.create({ data: { customerId, ...data } })
  revalidatePath(`/admin/customers/${customerId}`)
  return { success: true as const }
}

export async function updateServiceRecord(
  id: string,
  data: {
    date?: Date
    serviceType?: string
    technicianName?: string
    summary?: string
    status?: string
  }
) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const record = await prisma.serviceRecord.findUnique({ where: { id } })
  if (!record) return { success: false as const, error: "Not found" }

  await prisma.serviceRecord.update({ where: { id }, data })
  revalidatePath(`/admin/customers/${record.customerId}`)
  return { success: true as const }
}

export async function deleteServiceRecord(id: string) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const record = await prisma.serviceRecord.findUnique({ where: { id } })
  if (!record) return { success: false as const, error: "Not found" }

  await prisma.serviceRecord.delete({ where: { id } })
  revalidatePath(`/admin/customers/${record.customerId}`)
  return { success: true as const }
}
