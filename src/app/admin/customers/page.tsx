import { getCustomers } from "@/actions/customers"
import { Button } from "@/components/ui/Button"
import { formatDateShort } from "@/lib/utils"
import Link from "next/link"
import { CustomerSearch } from "./CustomerSearch"

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const { search } = await searchParams
  const customers = await getCustomers(search)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <Link href="/admin/customers/new">
          <Button>+ New Customer</Button>
        </Link>
      </div>

      <CustomerSearch defaultValue={search ?? ""} />

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {customers.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500">
              {search ? `No customers matching "${search}"` : "No customers yet."}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Email</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Phone</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Address</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Joined</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 text-gray-600">{user.phone ?? "—"}</td>
                  <td className="px-6 py-4 text-gray-600">{user.customer?.address ?? "—"}</td>
                  <td className="px-6 py-4 text-gray-400">{formatDateShort(user.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/customers/${user.customer?.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      View →
                    </Link>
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
