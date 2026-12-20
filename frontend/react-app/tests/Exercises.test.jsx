import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

vi.mock('../src/api/exercisesApi', () => ({ getExercises: vi.fn(), getExercise: vi.fn() }))

import { getExercises } from '../src/api/exercisesApi'
import Exercises from '../src/pages/Exercises'

// Prints the current URL so tests can check that the filters are synced to it
function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname + location.search}</div>
}

function renderExercises(url = '/exercises') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/exercises"
          element={
            <>
              <Exercises onQueueExercise={vi.fn()} />
              <LocationDisplay />
            </>
          }
        />
        <Route path="/exercises/:id" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

const makeExercises = (count, startId = 1) =>
  Array.from({ length: count }, (_, i) => ({
    id: startId + i,
    name: `Exercise ${startId + i}`,
    muscle: 'Chest',
    equipment: 'Barbell',
    difficulty: 'Beginner',
    image: '/images/chest.svg',
  }))

describe('Exercises page', () => {
  beforeEach(() => {
    getExercises.mockReset()
    getExercises.mockResolvedValue({ exercises: makeExercises(3), total: 3 })
  })

  it('shows a loader first, then the exercise cards', async () => {
    renderExercises()

    expect(screen.getByRole('status')).toHaveTextContent('Loading exercises...')
    expect(await screen.findByText('Exercise 1')).toBeInTheDocument()
    expect(screen.getByText('Exercise 3')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing matches', async () => {
    getExercises.mockResolvedValue({ exercises: [], total: 0 })
    renderExercises()

    expect(
      await screen.findByText('No exercises match your search and filters.')
    ).toBeInTheDocument()
  })

  it('shows an error with a Retry button, and Retry loads the data', async () => {
    getExercises.mockRejectedValue(new Error('Cannot reach the server.'))
    const user = userEvent.setup()
    renderExercises()

    // useFetch retries once (after a short delay) before it gives up
    expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent(
      'Cannot reach the server.'
    )

    getExercises.mockResolvedValue({ exercises: makeExercises(2), total: 2 })
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Exercise 1')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('reads search, filters and page from the URL', async () => {
    getExercises.mockResolvedValue({ exercises: makeExercises(6, 7), total: 12 })
    renderExercises('/exercises?q=bench&muscle=Chest&difficulty=Advanced&page=2')

    await screen.findByText('Exercise 7')

    expect(getExercises).toHaveBeenCalledWith(
      expect.objectContaining({
        search: 'bench',
        muscle: 'Chest',
        difficulty: 'Advanced',
        equipment: 'All',
        page: 2,
      }),
      expect.anything()
    )
    expect(screen.getByLabelText('Search exercises')).toHaveValue('bench')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
  })

  it('writes a clicked filter to the URL and goes back to page 1', async () => {
    getExercises.mockResolvedValue({ exercises: makeExercises(6), total: 12 })
    const user = userEvent.setup()
    renderExercises('/exercises?page=2')
    await screen.findByText('Page 2 of 2')

    await user.click(screen.getByRole('button', { name: 'Back' }))

    await waitFor(() => {
      const url = screen.getByTestId('location').textContent
      expect(url).toContain('muscle=Back')
      expect(url).not.toContain('page=')
    })
    expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('puts the debounced search text into the URL', async () => {
    const user = userEvent.setup()
    renderExercises()
    await screen.findByText('Exercise 1')

    await user.type(screen.getByLabelText('Search exercises'), 'squat')

    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('q=squat'), {
      timeout: 2000,
    })
  })

  it('paginates through the URL', async () => {
    getExercises.mockResolvedValue({ exercises: makeExercises(6), total: 12 })
    const user = userEvent.setup()
    renderExercises()

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Previous/ })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Next/ }))

    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('page=2'))
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument()
  })

  it('opens the detail page from a card', async () => {
    const user = userEvent.setup()
    renderExercises()
    await screen.findByText('Exercise 1')

    await user.click(screen.getAllByRole('button', { name: 'Details' })[0])

    expect(screen.getByTestId('location')).toHaveTextContent('/exercises/1')
  })
})
