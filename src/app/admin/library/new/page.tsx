import { ArticleEditor } from "@/components/admin/ArticleEditor"
import Link from "next/link"

export default function NewArticlePage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/library" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Library
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">New Article</h1>
      </div>
      <ArticleEditor />
    </div>
  )
}
