import { getArticleById } from "@/actions/articles"
import { notFound } from "next/navigation"
import { parseJsonField, formatDate } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import Link from "next/link"

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const article = await getArticleById(id)
  if (!article) notFound()

  const tags = parseJsonField<string[]>(article.tags, [])

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <Link href="/portal/library" className="text-sm text-gray-400 hover:text-gray-600">
          ← Back to Library
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
        <div className="mb-6">
          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {article.category}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">{article.title}</h1>

        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mb-8">
          <span>Updated {formatDate(article.updatedAt)}</span>
          {tags.length > 0 && (
            <>
              <span>·</span>
              <div className="flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <span key={tag} className="bg-gray-100 px-2 py-0.5 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <article className="prose prose-slate max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
        </article>
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Questions?{" "}
          <Link href="/portal/requests/new" className="text-blue-600 hover:underline">
            Submit a service request
          </Link>{" "}
          and we'll help.
        </p>
      </div>
    </div>
  )
}
