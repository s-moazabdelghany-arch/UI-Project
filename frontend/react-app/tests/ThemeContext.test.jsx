import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, useTheme } from '../src/context/ThemeContext'

function ThemeButton() {
  const { theme, toggleTheme } = useTheme()
  return <button onClick={toggleTheme}>current: {theme}</button>
}

describe('ThemeContext', () => {
  it('starts in light mode and toggles to dark (class on <html> + saved in localStorage)', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider>
        <ThemeButton />
      </ThemeProvider>
    )

    expect(screen.getByRole('button')).toHaveTextContent('current: light')
    expect(document.documentElement).not.toHaveClass('dark')

    await user.click(screen.getByRole('button'))

    expect(screen.getByRole('button')).toHaveTextContent('current: dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(window.localStorage.getItem('fittrack_theme')).toBe('"dark"')

    await user.click(screen.getByRole('button'))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(window.localStorage.getItem('fittrack_theme')).toBe('"light"')
  })

  it('restores the saved theme after a reload', () => {
    window.localStorage.setItem('fittrack_theme', JSON.stringify('dark'))

    render(
      <ThemeProvider>
        <ThemeButton />
      </ThemeProvider>
    )

    expect(screen.getByRole('button')).toHaveTextContent('current: dark')
    expect(document.documentElement).toHaveClass('dark')
  })
})
