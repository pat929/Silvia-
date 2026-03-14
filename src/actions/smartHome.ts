"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

async function checkOwnership(customerId: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")
  if (session.user.role === "ADMIN") return
  const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
  if (!customer || customer.id !== customerId) throw new Error("Unauthorized")
}

async function checkDeviceOwnership(id: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")
  const device = await prisma.smartHomeDevice.findUnique({ where: { id } })
  if (!device) return null
  if (session.user.role !== "ADMIN") {
    const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
    if (!customer || customer.id !== device.customerId) throw new Error("Unauthorized")
  }
  return device
}

export async function createSmartHomeDevice(
  customerId: string,
  data: {
    type: string
    brand?: string
    model?: string
    location?: string
    notes?: string
  }
) {
  await checkOwnership(customerId)
  await prisma.smartHomeDevice.create({ data: { customerId, ...data } })
  revalidatePath(`/admin/customers/${customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}

export async function updateSmartHomeDevice(
  id: string,
  data: {
    type?: string
    brand?: string
    model?: string
    location?: string
    notes?: string
  }
) {
  const device = await checkDeviceOwnership(id)
  if (!device) return { success: false as const, error: "Not found" }
  await prisma.smartHomeDevice.update({ where: { id }, data })
  revalidatePath(`/admin/customers/${device.customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}

export async function deleteSmartHomeDevice(id: string) {
  const device = await checkDeviceOwnership(id)
  if (!device) return { success: false as const, error: "Not found" }
  await prisma.smartHomeDevice.delete({ where: { id } })
  revalidatePath(`/admin/customers/${device.customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}
