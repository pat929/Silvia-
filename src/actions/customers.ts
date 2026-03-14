"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"

function requireAdmin(role: string | undefined) {
  if (role !== "ADMIN") throw new Error("Unauthorized")
}

export async function getCustomers(search?: string) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  return prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
              { customer: { address: { contains: search } } },
            ],
          }
        : {}),
    },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  })
}

export async function getCustomerById(id: string) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  return prisma.customer.findUnique({
    where: { id },
    include: {
      user: true,
      devices: { orderBy: { createdAt: "asc" } },
      smartHomeDevices: { orderBy: { createdAt: "asc" } },
      networkSetup: true,
      serviceRecords: { orderBy: { date: "desc" } },
      serviceRequests: { orderBy: { createdAt: "desc" } },
    },
  })
}

export async function createCustomer(data: {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
  notes?: string
}) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const existing = await prisma.user.findUnique({ where: { email: data.email } })
  if (existing) return { success: false as const, error: "Email already in use" }

  const passwordHash = await bcrypt.hash(data.password, 12)

  await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      phone: data.phone,
      passwordHash,
      role: "CUSTOMER",
      customer: {
        create: {
          address: data.address,
          notes: data.notes,
        },
      },
    },
  })

  revalidatePath("/admin/customers")
  return { success: true as const }
}

export async function updateCustomer(
  customerId: string,
  data: {
    name?: string
    phone?: string
    address?: string
    notes?: string
  }
) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: { user: true },
  })
  if (!customer) return { success: false as const, error: "Customer not found" }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: customer.userId },
      data: { name: data.name, phone: data.phone },
    }),
    prisma.customer.update({
      where: { id: customerId },
      data: { address: data.address, notes: data.notes },
    }),
  ])

  revalidatePath(`/admin/customers/${customerId}`)
  revalidatePath("/admin/customers")
  return { success: true as const }
}

export async function deleteCustomer(customerId: string) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const customer = await prisma.customer.findUnique({ where: { id: customerId } })
  if (!customer) return { success: false as const, error: "Not found" }

  await prisma.user.delete({ where: { id: customer.userId } })
  revalidatePath("/admin/customers")
  return { success: true as const }
}
