"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createArticle, updateArticle } from "@/actions/articles"
import { Button } from "@/components/ui/Button"
import { InputField, SelectField } from "@/components/ui/FormField"
import { ARTICLE_CATEGORIES } from "@/lib/constants"
import { parseJsonField } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface ArticleEditorProps {
  article?: {
    id: string
    title: string
    content: string
    category: string
    tags: string | null
    published: boolean
  }
}

export function ArticleEditor({ article }: ArticleEditorProps) {
  const router = useRouter()
  const [title, setTitle] = useState(article?.title ?? "")
  const [content, setContent] = useState(article?.content ?? "")
  const [category, setCategory] = useState(article?.category ?? ARTICLE_CATEGORIES[0])
  const [tagsInput, setTagsInput] = useState(
    parseJsonField<string[]>(article?.tags, []).join(", ")
  )
  const [published, setPublished] = useState(article?.published ?? false)
  const [preview, setPreview] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    if (article) {
      await updateArticle(article.id, { title, content, category, tags, published })
    } else {
      const result = await createArticle({ title, content, category, tags, published })
      if (result.success) {
        router.push("/admin/library")
        return
      }
    }

    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <InputField
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title…"
          />
        </div>
        <SelectField
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={ARTICLE_CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
      </div>

      <InputField
        label="Tags (comma-separated)"
        value={tagsInput}
        onChange={(e) => setTagsInput(e.target.value)}
        placeholder="networking, router, wifi"
      />

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">Published (visible to customers)</span>
        </label>
      </div>

      {/* Editor / Preview toggle */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">Content (Markdown)</label>
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="text-sm text-blue-600 hover:underline"
          >
            {preview ? "← Edit" : "Preview →"}
          </button>
        </div>

        {preview ? (
          <div className="min-h-64 p-4 border border-gray-200 rounded-lg bg-white prose prose-slate max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || "*Nothing to preview yet.*"}</ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            placeholder="Write your article in Markdown…"
            className="block w-full font-mono text-sm border border-gray-300 rounded-lg px-4 py-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
          />
        )}
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={loading || !title || !content}>
          {loading ? "Saving…" : article ? "Save Changes" : "Create Article"}
        </Button>
        <Button variant="secondary" onClick={() => router.push("/admin/library")}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
