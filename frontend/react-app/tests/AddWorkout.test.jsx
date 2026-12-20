import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import AddWorkout from '../src/pages/AddWorkout'

const queue = [
  { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
  { id: 2, name: 'Pull-Ups', sets: '3', reps: 'Failure', target: 'Bodyweight' },
]

function renderForm(props = {}, url = '/add-workout') {
  const handlers = {
    onSaveWorkout: vi.fn(),
    onUpdateWorkout: vi.fn(),
    setRoutineExercises: vi.fn(),
  }
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        {['/add-workout', '/add-workout/:id'].map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <AddWorkout
                routineExercises={queue}
                workouts={[]}
                workoutsLoading={false}
                unit="kg"
                {...handlers}
                {...props}
              />
            }
          />
        ))}
        <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
      </Routes>
    </MemoryRouter>
  )
  return handlers
}

describe('AddWorkout form', () => {
  it('requires a routine name', async () => {
    const user = userEvent.setup()
    const { onSaveWorkout } = renderForm()

    await user.click(screen.getByRole('button', { name: 'Save Workout' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a routine name before saving.')
    expect(onSaveWorkout).not.toHaveBeenCalled()
  })

  it('requires at least one exercise', async () => {
    const user = userEvent.setup()
    const { onSaveWorkout } = renderForm({ routineExercises: [] })

    await user.type(screen.getByLabelText('Routine Name'), 'Push Day')
    await user.click(screen.getByRole('button', { name: 'Save Workout' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Add at least one exercise to save a workout.')
    expect(onSaveWorkout).not.toHaveBeenCalled()
  })

  it('saves right away (optimistic): calls onSaveWorkout, shows the message and clears the form', async () => {
    const user = userEvent.setup()
    const { onSaveWorkout } = renderForm()

    await user.type(screen.getByLabelText('Routine Name'), '  Push Day  ')
    await user.click(screen.getByRole('button', { name: 'Save Workout' }))

    expect(onSaveWorkout).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Push Day', exercises: queue })
    )
    expect(screen.getByText(/Saved "Push Day" with 2 exercise\(s\)/)).toBeInTheDocument()
    expect(screen.getByLabelText('Routine Name')).toHaveValue('')
  })

  it('renders one reorder handle per exercise', () => {
    renderForm()

    expect(screen.getByRole('button', { name: 'Reorder Barbell Bench Press' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reorder Pull-Ups' })).toBeInTheDocument()
  })

  it('edit mode: fills the form, then updates and returns to the Dashboard', async () => {
    const user = userEvent.setup()
    const workout = {
      id: 5,
      name: 'Leg Day',
      targetMuscles: 'Legs',
      completions: 0,
      exercises: [{ id: 1, name: 'Squat', sets: '5', reps: '5', target: '100' }],
    }
    const { onUpdateWorkout } = renderForm({ workouts: [workout] }, '/add-workout/5')

    expect(screen.getByRole('heading', { name: 'Edit Workout' })).toBeInTheDocument()
    expect(screen.getByLabelText('Routine Name')).toHaveValue('Leg Day')

    await user.click(screen.getByRole('button', { name: 'Update Workout' }))

    expect(onUpdateWorkout).toHaveBeenCalledWith(5, expect.objectContaining({ name: 'Leg Day' }))
    expect(screen.getByRole('heading', { name: 'Dashboard page' })).toBeInTheDocument()
  })

  it('edit mode: shows a loader while workouts load and a message when the workout is missing', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/add-workout/5']}>
        <Routes>
          <Route
            path="/add-workout/:id"
            element={<AddWorkout workouts={[]} workoutsLoading={true} />}
          />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading workout...')
    unmount()

    renderForm({}, '/add-workout/99')
    expect(screen.getByText(/Workout not found/)).toBeInTheDocument()
  })
})
