export default function PageLoader() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="w-full max-w-4xl mx-auto flex flex-col gap-6 animate-pulse"
    >
      <span className="sr-only">Loading page...</span>
      <div className="h-8 w-48 bg-gray-300 rounded" />
      <div className="h-4 w-72 max-w-full bg-gray-200 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-24 bg-gray-200 rounded" />
        <div className="h-24 bg-gray-200 rounded" />
        <div className="h-24 bg-gray-200 rounded" />
      </div>
      <div className="h-56 bg-gray-200 rounded" />
    </div>
  )
}
