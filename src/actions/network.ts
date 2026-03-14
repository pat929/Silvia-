"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { serializeJsonField } from "@/lib/utils"

async function checkOwnership(customerId: string) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")
  if (session.user.role === "ADMIN") return
  const customer = await prisma.customer.findUnique({ where: { userId: session.user.id } })
  if (!customer || customer.id !== customerId) throw new Error("Unauthorized")
}

export async function upsertNetworkSetup(
  customerId: string,
  data: {
    isp?: string
    routerMake?: string
    routerModel?: string
    wifiNetworks?: { name: string; band: string }[]
    notes?: string
  }
) {
  await checkOwnership(customerId)

  await prisma.networkSetup.upsert({
    where: { customerId },
    update: {
      isp: data.isp,
      routerMake: data.routerMake,
      routerModel: data.routerModel,
      wifiNetworks: data.wifiNetworks ? serializeJsonField(data.wifiNetworks) : undefined,
      notes: data.notes,
    },
    create: {
      customerId,
      isp: data.isp,
      routerMake: data.routerMake,
      routerModel: data.routerModel,
      wifiNetworks: data.wifiNetworks ? serializeJsonField(data.wifiNetworks) : undefined,
      notes: data.notes,
    },
  })

  revalidatePath(`/admin/customers/${customerId}`)
  revalidatePath("/portal/profile")
  return { success: true as const }
}
