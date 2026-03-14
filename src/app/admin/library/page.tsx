import { getArticles } from "@/actions/articles"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"
import { DeleteArticleButton } from "./DeleteArticleButton"

export default async function AdminLibraryPage() {
  const articles = await getArticles()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Resource Library</h1>
        <Link href="/admin/library/new">
          <Button>+ New Article</Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {articles.length === 0 ? (
          <div className="py-12 text-center text-gray-500 text-sm">
            No articles yet. Create your first one!
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Title</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Category</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Updated</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {articles.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{article.title}</td>
                  <td className="px-6 py-4 text-gray-600">{article.category}</td>
                  <td className="px-6 py-4">
                    <Badge
                      label={article.published ? "Published" : "Draft"}
                      color={article.published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}
                    />
                  </td>
                  <td className="px-6 py-4 text-gray-400">{formatDateShort(article.updatedAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/library/${article.id}/edit`} className="text-blue-600 hover:underline font-medium text-sm">
                        Edit
                      </Link>
                      <DeleteArticleButton id={article.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
