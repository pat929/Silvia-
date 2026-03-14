"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function getAuthorizedCustomerId(requestedCustomerId: string): Promise<string> {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  if (session.user.role === "ADMIN") return requestedCustomerId

  // Customer can only access their own data
  const customer = await prisma.customer.findUnique({
    where: { userId: session.user.id },
  })
  if (!customer || customer.id !== requestedCustomerId) throw new Error("Unauthorized")
  return customer.id
}

export async function getDevicesByCustomer(customerId: string) {
  await getAuthorizedCustomerId(customerId)
  return prisma.device.findMany({
    where: { customerId },
    orderBy: { createdAt: "asc" },
  })
}

export async function createDevice(
  customerId: string,
  data: {
    name: string
    make?: string
    model?: string
    serialNumber?: string
    purchaseYear?: number
    notes?: string
    category?: string
  }
) {
  await getAuthorizedCustomerId(customerId)
  await prisma.device.create({ data: { customerId, ...data } })
  revalidatePath(`/admin/customers/${customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}

export async function updateDevice(
  id: string,
  data: {
    name?: string
    make?: string
    model?: string
    serialNumber?: string
    purchaseYear?: number
    notes?: string
    category?: string
  }
) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  const device = await prisma.device.findUnique({ where: { id } })
  if (!device) return { success: false as const, error: "Not found" }

  if (session.user.role !== "ADMIN") {
    const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
    if (!customer || customer.id !== device.customerId) throw new Error("Unauthorized")
  }

  await prisma.device.update({ where: { id }, data })
  revalidatePath(`/admin/customers/${device.customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}

export async function deleteDevice(id: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  const device = await prisma.device.findUnique({ where: { id } })
  if (!device) return { success: false as const, error: "Not found" }

  if (session.user.role !== "ADMIN") {
    const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
    if (!customer || customer.id !== device.customerId) throw new Error("Unauthorized")
  }

  await prisma.device.delete({ where: { id } })
  revalidatePath(`/admin/customers/${device.customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}
