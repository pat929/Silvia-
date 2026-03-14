"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { serializeJsonField } from "@/lib/utils"

function requireAdmin(role: string | undefined) {
  if (role !== "ADMIN") throw new Error("Unauthorized")
}

export async function getArticles(options?: { published?: boolean; category?: string }) {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  return prisma.resourceArticle.findMany({
    where: {
      ...(options?.published !== undefined ? { published: options.published } : {}),
      ...(!isAdmin ? { published: true } : {}),
      ...(options?.category ? { category: options.category } : {}),
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function getArticleById(id: string) {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  const article = await prisma.resourceArticle.findUnique({ where: { id } })
  if (!article) return null
  if (!isAdmin && !article.published) return null
  return article
}

export async function createArticle(data: {
  title: string
  content: string
  category: string
  tags?: string[]
  published?: boolean
}) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  const article = await prisma.resourceArticle.create({
    data: {
      title: data.title,
      content: data.content,
      category: data.category,
      tags: data.tags ? serializeJsonField(data.tags) : null,
      published: data.published ?? false,
    },
  })

  revalidatePath("/admin/library")
  revalidatePath("/portal/library")
  return { success: true as const, id: article.id }
}

export async function updateArticle(
  id: string,
  data: {
    title?: string
    content?: string
    category?: string
    tags?: string[]
    published?: boolean
  }
) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  await prisma.resourceArticle.update({
    where: { id },
    data: {
      ...data,
      tags: data.tags !== undefined ? serializeJsonField(data.tags) : undefined,
    },
  })

  revalidatePath("/admin/library")
  revalidatePath(`/admin/library/${id}/edit`)
  revalidatePath("/portal/library")
  revalidatePath(`/portal/library/${id}`)
  return { success: true as const }
}

export async function deleteArticle(id: string) {
  const session = await auth()
  requireAdmin(session?.user?.role)

  await prisma.resourceArticle.delete({ where: { id } })
  revalidatePath("/admin/library")
  revalidatePath("/portal/library")
  return { success: true as const }
}
