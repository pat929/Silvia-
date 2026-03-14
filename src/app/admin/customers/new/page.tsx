"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createCustomer } from "@/actions/customers"
import { Button } from "@/components/ui/Button"
import { InputField, TextareaField } from "@/components/ui/FormField"
import { Card, CardTitle } from "@/components/ui/Card"
import Link from "next/link"

export default function NewCustomerPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const fd = new FormData(e.currentTarget)
    const result = await createCustomer({
      name: fd.get("name") as string,
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      phone: fd.get("phone") as string,
      address: fd.get("address") as string,
      notes: fd.get("notes") as string,
    })

    setLoading(false)
    if (result.success) {
      router.push("/admin/customers")
    } else {
      setError(result.error)
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/customers" className="text-gray-400 hover:text-gray-600">
          ← Customers
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">New Customer</h1>
      </div>

      <Card>
        <CardTitle className="mb-6">Customer Details</CardTitle>
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField label="Full Name" name="name" required placeholder="Jane Smith" />
          <InputField label="Email" name="email" type="email" required placeholder="jane@example.com" />
          <InputField label="Password" name="password" type="password" required placeholder="Minimum 8 characters" minLength={8} />
          <InputField label="Phone" name="phone" type="tel" placeholder="555-0100" />
          <InputField label="Address" name="address" placeholder="123 Main St, Springfield" />
          <TextareaField label="Notes" name="notes" rows={3} placeholder="Any special notes about this customer…" />

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create Customer"}
            </Button>
            <Link href="/admin/customers">
              <Button type="button" variant="secondary">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
