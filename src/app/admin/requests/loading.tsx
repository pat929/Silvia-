export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 h-96 animate-pulse" />
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 h-96 animate-pulse" />
      </div>
    </div>
  )
}
