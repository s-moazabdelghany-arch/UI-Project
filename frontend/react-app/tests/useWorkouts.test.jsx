import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor, screen } from '@testing-library/react'

vi.mock('../src/api/workoutsApi', () => ({
  getWorkouts: vi.fn(),
  createWorkout: vi.fn(),
  updateWorkout: vi.fn(),
  deleteWorkout: vi.fn(),
  addHistory: vi.fn(),
}))

import {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  addHistory,
} from '../src/api/workoutsApi'
import { ToastProvider } from '../src/context/ToastContext'
import useWorkouts from '../src/hooks/useWorkouts'

const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>

const existing = {
  id: 1,
  name: 'Upper Body Push',
  targetMuscles: 'Chest',
  completions: 1,
  exercises: [{ id: 1, name: 'Bench Press', sets: '4', reps: '8', target: '80' }],
}

async function renderLoaded() {
  const hook = renderHook(() => useWorkouts(), { wrapper })
  await waitFor(() => expect(hook.result.current.loading).toBe(false))
  return hook
}

describe('useWorkouts (optimistic updates)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    getWorkouts.mockResolvedValue([existing])
  })

  it('loads the workouts from the API', async () => {
    const { result } = await renderLoaded()
    expect(result.current.workouts).toEqual([existing])
  })

  it('shows a new workout immediately, then swaps in the saved one', async () => {
    let resolveCreate
    createWorkout.mockReturnValue(new Promise((resolve) => (resolveCreate = resolve)))
    const { result } = await renderLoaded()

    let promise
    act(() => {
      promise = result.current.addWorkout({ name: 'Leg Day', targetMuscles: 'Legs', exercises: [] })
    })

    // visible BEFORE the API answered, marked as pending
    expect(result.current.workouts[0]).toMatchObject({ name: 'Leg Day', pending: true })
    expect(result.current.workouts).toHaveLength(2)

    await act(async () => {
      resolveCreate({ id: 9, name: 'Leg Day', targetMuscles: 'Legs', completions: 0, exercises: [] })
      await promise
    })

    expect(result.current.workouts[0]).toMatchObject({ id: 9, name: 'Leg Day' })
    expect(result.current.workouts[0].pending).toBeUndefined()
  })

  it('rolls back a failed create and shows an error toast', async () => {
    createWorkout.mockRejectedValue(new Error('Request failed with status 500.'))
    const { result } = await renderLoaded()

    let saved
    await act(async () => {
      saved = await result.current.addWorkout({ name: 'Leg Day', targetMuscles: '', exercises: [] })
    })

    expect(saved).toBe(false)
    expect(result.current.workouts).toEqual([existing])
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save "Leg Day"')
  })

  it('rolls back a failed delete: the workout comes back in the same place', async () => {
    deleteWorkout.mockRejectedValue(new Error('Request failed with status 500.'))
    const { result } = await renderLoaded()

    await act(async () => {
      await result.current.removeWorkout(1)
    })

    expect(result.current.workouts).toEqual([existing])
    expect(screen.getByRole('alert')).toHaveTextContent('Could not delete "Upper Body Push"')
  })

  it('keeps a delete that the API accepted', async () => {
    deleteWorkout.mockResolvedValue(undefined)
    const { result } = await renderLoaded()

    await act(async () => {
      await result.current.removeWorkout(1)
    })

    expect(result.current.workouts).toEqual([])
  })

  it('rolls back a failed edit to the old values', async () => {
    updateWorkout.mockRejectedValue(new Error('Request failed with status 500.'))
    const { result } = await renderLoaded()

    await act(async () => {
      await result.current.editWorkout(1, { name: 'Renamed' })
    })

    expect(result.current.workouts[0].name).toBe('Upper Body Push')
  })

  it('undoes the counter when logging a session fails', async () => {
    updateWorkout.mockResolvedValue({ ...existing, completions: 2 })
    addHistory.mockRejectedValue(new Error('Request failed with status 500.'))
    const { result } = await renderLoaded()

    await act(async () => {
      await result.current.logSession(1)
    })

    expect(result.current.workouts[0].completions).toBe(1)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not log')
  })
})
