import { useCallback, useEffect, useRef } from 'react'
import useFetch from './useFetch'
import { useToast } from '../context/ToastContext'
import {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  addHistory,
} from '../api/workoutsApi'

export default function useWorkouts() {
  const toast = useToast()
  const { data, setData, loading, error, retry } = useFetch((signal) => getWorkouts({ signal }), [])
  const workouts = data ?? []

  const workoutsRef = useRef(workouts)
  useEffect(() => {
    workoutsRef.current = data ?? []
  })

  const update = useCallback((updater) => setData((prev) => updater(prev ?? [])), [setData])

  const addWorkout = useCallback(
    async (payload) => {
      const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      update((prev) => [{ ...payload, id: tempId, completions: 0, pending: true }, ...prev])
      try {
        const created = await createWorkout({ ...payload, completions: 0 })
        update((prev) => prev.map((w) => (w.id === tempId ? created : w)))
        return true
      } catch (err) {
        update((prev) => prev.filter((w) => w.id !== tempId))
        toast.error(`Could not save "${payload.name}", so it was removed again. ${err.message}`)
        return false
      }
    },
    [update, toast]
  )

  const editWorkout = useCallback(
    async (id, changes) => {
      const before = workoutsRef.current.find((w) => w.id === id)
      if (!before) return false
      update((prev) => prev.map((w) => (w.id === id ? { ...w, ...changes } : w)))
      try {
        const saved = await updateWorkout(id, changes)
        update((prev) => prev.map((w) => (w.id === id ? saved : w)))
        return true
      } catch (err) {
        update((prev) => prev.map((w) => (w.id === id ? before : w)))
        toast.error(`Could not update "${before.name}". Your changes were reverted. ${err.message}`)
        return false
      }
    },
    [update, toast]
  )

  const removeWorkout = useCallback(
    async (id) => {
      const index = workoutsRef.current.findIndex((w) => w.id === id)
      if (index < 0) return false
      const removed = workoutsRef.current[index]
      update((prev) => prev.filter((w) => w.id !== id))
      try {
        await deleteWorkout(id)
        toast.success(`Deleted "${removed.name}".`)
        return true
      } catch (err) {
        update((prev) => {
          const next = [...prev]
          next.splice(Math.min(index, next.length), 0, removed)
          return next
        })
        toast.error(`Could not delete "${removed.name}". It was restored. ${err.message}`)
        return false
      }
    },
    [update, toast]
  )

  const logSession = useCallback(
    async (id, setsDone) => {
      const before = workoutsRef.current.find((w) => w.id === id)
      if (!before) return false
      const previousCount = before.completions || 0
      const plannedSets = before.exercises.reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0)

      update((prev) =>
        prev.map((w) => (w.id === id ? { ...w, completions: previousCount + 1 } : w))
      )

      let countSaved = false
      try {
        await updateWorkout(id, { completions: previousCount + 1 })
        countSaved = true
        await addHistory({
          workoutId: id,
          workoutName: before.name,
          exercises: before.exercises.length,
          setsCompleted: setsDone ?? plannedSets,
          date: new Date().toISOString(),
        })
        return true
      } catch (err) {
        update((prev) => prev.map((w) => (w.id === id ? { ...w, completions: previousCount } : w)))
        if (countSaved) {
          try {
            await updateWorkout(id, { completions: previousCount })
          } catch {
          }
        }
        toast.error(`Could not log "${before.name}". ${err.message}`)
        return false
      }
    },
    [update, toast]
  )

  return { workouts, loading, error, retry, addWorkout, editWorkout, removeWorkout, logSession }
}
