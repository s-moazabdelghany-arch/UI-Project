import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import CommandPalette from '../src/components/CommandPalette'
import { ThemeProvider } from '../src/context/ThemeContext'
import useKeyboardShortcut from '../src/hooks/useKeyboardShortcut'

function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname + location.search}</div>
}

function renderPalette(onClose = vi.fn()) {
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <ThemeProvider>
        <CommandPalette onClose={onClose} />
        <LocationDisplay />
      </ThemeProvider>
    </MemoryRouter>
  )
  return onClose
}

describe('CommandPalette', () => {
  it('focuses the search box and lists the page commands', () => {
    renderPalette()

    expect(screen.getByRole('combobox')).toHaveFocus()
    expect(screen.getByRole('option', { name: 'Go to Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('filters the commands while typing', async () => {
    const user = userEvent.setup()
    renderPalette()

    await user.type(screen.getByRole('combobox'), 'hist')

    expect(screen.getByRole('option', { name: 'Go to History' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Go to Settings' })).not.toBeInTheDocument()
  })

  it('Enter searches the exercises and closes the palette', async () => {
    const user = userEvent.setup()
    const onClose = renderPalette()

    await user.type(screen.getByRole('combobox'), 'squat{Enter}')

    expect(screen.getByTestId('location')).toHaveTextContent('/exercises?q=squat')
    expect(onClose).toHaveBeenCalled()
  })

  it('arrow keys move the highlight and Enter runs that command', async () => {
    const user = userEvent.setup()
    renderPalette()

    await user.keyboard('{ArrowDown}{Enter}') // 1st = Dashboard, 2nd = Exercises

    expect(screen.getByTestId('location')).toHaveTextContent('/exercises')
  })

  it('Esc closes it', async () => {
    const user = userEvent.setup()
    const onClose = renderPalette()

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalled()
  })
})

describe('useKeyboardShortcut', () => {
  function Probe({ onShortcut }) {
    useKeyboardShortcut('k', onShortcut, { ctrlOrMeta: true })
    return null
  }

  it('fires for Ctrl+K and Cmd+K, but not for plain K', async () => {
    const user = userEvent.setup()
    const onShortcut = vi.fn()
    render(<Probe onShortcut={onShortcut} />)

    await user.keyboard('k')
    expect(onShortcut).not.toHaveBeenCalled()

    await user.keyboard('{Control>}k{/Control}')
    expect(onShortcut).toHaveBeenCalledTimes(1)

    await user.keyboard('{Meta>}k{/Meta}')
    expect(onShortcut).toHaveBeenCalledTimes(2)
  })
})
