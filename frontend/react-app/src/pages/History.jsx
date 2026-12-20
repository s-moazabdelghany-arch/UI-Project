import Card from '../components/Card'
import Button from '../components/Button'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'
import { useToast } from '../context/ToastContext'
import useFetch from '../hooks/useFetch'
import { getHistory, deleteHistory } from '../api/workoutsApi'

function downloadFile(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const csvCell = (value) => `"${String(value).replace(/"/g, '""')}"`

export default function History() {
  const toast = useToast()
  const { data, setData, loading, error, retry } = useFetch(
    (signal) => getHistory({ signal }),
    [],
    { retries: 1, retryDelay: 300 }
  )
  const entries = data ?? []

  async function handleDelete(entry) {
    const index = entries.findIndex((e) => e.id === entry.id)
    setData((prev) => (prev ?? []).filter((e) => e.id !== entry.id))
    try {
      await deleteHistory(entry.id)
    } catch (err) {
      setData((prev) => {
        const next = [...(prev ?? [])]
        next.splice(Math.min(Math.max(index, 0), next.length), 0, entry)
        return next
      })
      toast.error(`Could not delete the "${entry.workoutName}" entry. It was restored. ${err.message}`)
    }
  }

  function exportCSV() {
    const header = ['Date', 'Workout', 'Exercises', 'Sets Completed']
    const rows = entries.map((e) => [
      new Date(e.date).toLocaleString(),
      e.workoutName,
      e.exercises,
      e.setsCompleted,
    ])
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
    downloadFile('workout-history.csv', csv, 'text/csv')
  }

  function exportJSON() {
    downloadFile('workout-history.json', JSON.stringify(entries, null, 2), 'application/json')
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">History</h2>
          <p className="text-gray-600 mt-1">Every finished workout session.</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={exportCSV}
            disabled={entries.length === 0}
          >
            Export CSV
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={exportJSON}
            disabled={entries.length === 0}
          >
            Export JSON
          </Button>
        </div>
      </div>

      {loading && <Loader text="Loading history..." />}
      {!loading && error && (
        <ErrorMessage message={error} onRetry={retry} />
      )}

      {!loading && !error && entries.length === 0 && (
        <Card>
          <p className="text-gray-600 text-center">
            No sessions logged yet. Start a workout from the Dashboard.
          </p>
        </Card>
      )}

      {!loading && !error && entries.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gray-300 text-gray-600">
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Workout</th>
                <th className="py-2 pr-4">Exercises</th>
                <th className="py-2 pr-4">Sets</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-200">
                  <td className="py-3 pr-4">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="py-3 pr-4 font-medium">{entry.workoutName}</td>
                  <td className="py-3 pr-4">{entry.exercises}</td>
                  <td className="py-3 pr-4">{entry.setsCompleted}</td>
                  <td className="py-3 text-right">
                    <Button type="button" variant="danger" onClick={() => handleDelete(entry)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
