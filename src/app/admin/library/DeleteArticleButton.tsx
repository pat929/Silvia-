"use client"

import { deleteArticle } from "@/actions/articles"
import { useRouter } from "next/navigation"

export function DeleteArticleButton({ id }: { id: string }) {
  const router = useRouter()

  async function handleDelete() {
    if (!confirm("Delete this article? This cannot be undone.")) return
    await deleteArticle(id)
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="text-red-500 hover:underline font-medium text-sm"
    >
      Delete
    </button>
  )
}
