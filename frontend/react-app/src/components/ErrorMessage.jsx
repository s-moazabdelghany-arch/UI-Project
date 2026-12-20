import Button from './Button'

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-300 text-red-800 p-4 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <span className="font-medium">{message || 'Something went wrong.'}</span>
      {onRetry && (
        <Button type="button" className="py-2 px-4 text-sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}
