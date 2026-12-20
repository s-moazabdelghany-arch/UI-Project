import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WorkoutCard from '../src/components/WorkoutCard'

const workout = {
  id: 1,
  name: 'Upper Body Push',
  targetMuscles: 'Chest & Triceps',
  completions: 2,
  exercises: [
    { id: 1, name: 'Bench Press', sets: '4', reps: '8-10', target: '80' },
    { id: 2, name: 'Push-Ups', sets: '3', reps: '15', target: '' },
  ],
}

function renderCard(overrides = {}) {
  const handlers = { onLog: vi.fn(), onStart: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() }
  render(<WorkoutCard workout={workout} unit="kg" {...handlers} {...overrides} />)
  return handlers
}

describe('WorkoutCard', () => {
  it('shows the routine details, and the unit only for exercises with a target', () => {
    renderCard()

    expect(screen.getByRole('heading', { name: 'Upper Body Push' })).toBeInTheDocument()
    expect(screen.getByText('Chest & Triceps')).toBeInTheDocument()
    expect(screen.getByText(/Completed 2 time\(s\)/)).toBeInTheDocument()
    expect(screen.getByText(/4 sets × 8-10 reps \(80 kg\)/)).toBeInTheDocument()
    expect(screen.getByText(/3 sets × 15 reps$/)).toBeInTheDocument()
  })

  it('falls back to "Full Body" when no target muscles are set', () => {
    renderCard({ workout: { ...workout, targetMuscles: '' } })
    expect(screen.getByText('Full Body')).toBeInTheDocument()
  })

  it('passes the workout to each action handler', async () => {
    const user = userEvent.setup()
    const { onLog, onStart, onEdit, onDelete } = renderCard()

    await user.click(screen.getByRole('button', { name: '+ Log Session' }))
    await user.click(screen.getByRole('button', { name: 'Start Workout' }))
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    for (const handler of [onLog, onStart, onEdit, onDelete]) {
      expect(handler).toHaveBeenCalledWith(workout)
    }
  })

  it('shows "Saving..." and disables every action while the workout is still being saved', () => {
    renderCard({ workout: { ...workout, pending: true } })

    expect(screen.getByText('Saving...')).toBeInTheDocument()
    for (const name of ['+ Log Session', 'Start Workout', 'Edit', 'Delete']) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })
})
