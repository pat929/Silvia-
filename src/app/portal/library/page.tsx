import { getArticles } from "@/actions/articles"
import { parseJsonField, truncate } from "@/lib/utils"
import { ARTICLE_CATEGORIES } from "@/lib/constants"
import Link from "next/link"

export default async function PortalLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const articles = await getArticles({ published: true, category })

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resource Library</h1>
        <p className="text-gray-500 mt-1">Guides, tips, and how-tos for your home tech.</p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/portal/library"
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !category
              ? "bg-blue-600 text-white"
              : "bg-white border border-gray-300 text-gray-600 hover:border-gray-400"
          }`}
        >
          All
        </Link>
        {ARTICLE_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/portal/library?category=${encodeURIComponent(cat)}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              category === cat
                ? "bg-blue-600 text-white"
                : "bg-white border border-gray-300 text-gray-600 hover:border-gray-400"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className="py-12 text-center text-gray-500 text-sm">
          {category ? `No articles in "${category}" yet.` : "No articles published yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const tags = parseJsonField<string[]>(article.tags, [])
            return (
              <Link
                key={article.id}
                href={`/portal/library/${article.id}`}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:border-blue-300 hover:shadow-md transition-all group"
              >
                <div className="mb-3">
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {article.category}
                  </span>
                </div>
                <h2 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {article.title}
                </h2>
                <p className="text-sm text-gray-500 mt-2 line-clamp-3">
                  {truncate(article.content.replace(/[#*`_\[\]()]/g, "").trim(), 150)}
                </p>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
