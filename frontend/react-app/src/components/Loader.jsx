export default function Loader({ text = 'Loading...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-10 text-gray-600">
      <span className="w-5 h-5 border-2 border-gray-300 border-t-orange-500 rounded-full animate-spin" />
      <span className="font-medium">{text}</span>
    </div>
  )
}
