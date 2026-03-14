export default function Loading() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 h-24 animate-pulse" />
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 h-48 animate-pulse" />
    </div>
  )
}
