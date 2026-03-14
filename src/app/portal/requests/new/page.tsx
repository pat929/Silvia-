"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createServiceRequest } from "@/actions/serviceRequests"
import { Button } from "@/components/ui/Button"
import { TextareaField, SelectField, InputField } from "@/components/ui/FormField"
import { Card, CardTitle } from "@/components/ui/Card"
import { URGENCY_LEVELS } from "@/lib/constants"
import Link from "next/link"

export default function NewRequestPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const fd = new FormData(e.currentTarget)
    const result = await createServiceRequest({
      description: fd.get("description") as string,
      preferredDate: fd.get("preferredDate") as string || undefined,
      urgency: fd.get("urgency") as string,
    })

    setLoading(false)
    if (result.success) {
      router.push("/portal/requests")
    } else {
      setError("Something went wrong. Please try again.")
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/portal/requests" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Requests
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">New Service Request</h1>
      </div>

      <Card>
        <CardTitle className="mb-6">Tell us what you need help with</CardTitle>
        <form onSubmit={handleSubmit} className="space-y-5">
          <TextareaField
            label="Describe the issue"
            name="description"
            required
            rows={5}
            placeholder="e.g. My TV isn't connecting to WiFi after the router upgrade. It shows connected but no internet access…"
          />

          <SelectField
            label="Urgency"
            name="urgency"
            defaultValue="MEDIUM"
            options={URGENCY_LEVELS.map((u) => ({ value: u.value, label: u.label }))}
          />

          <InputField
            label="Preferred service date (optional)"
            name="preferredDate"
            type="date"
            min={new Date().toISOString().split("T")[0]}
          />

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting…" : "Submit Request"}
            </Button>
            <Link href="/portal/requests">
              <Button type="button" variant="secondary">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
