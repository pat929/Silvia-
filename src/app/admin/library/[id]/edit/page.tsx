import { getArticleById } from "@/actions/articles"
import { ArticleEditor } from "@/components/admin/ArticleEditor"
import { notFound } from "next/navigation"
import Link from "next/link"

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const article = await getArticleById(id)
  if (!article) notFound()

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/library" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Library
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Edit Article</h1>
      </div>
      <ArticleEditor article={article} />
    </div>
  )
}
