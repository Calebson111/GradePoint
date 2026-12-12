import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext'

export function ThemeProvider({ children }) {
  const stored = localStorage.getItem('gradepoint.theme')
  const initialTheme = stored && ['light', 'dark', 'system'].includes(stored)
    ? stored
    : 'system'
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('theme-light', 'theme-dark')
    if (theme === 'system') {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('theme-dark')
      }
    } else if (theme === 'dark') {
      root.classList.add('theme-dark')
    } else if (theme === 'light') {
      root.classList.add('theme-light')
    }
    localStorage.setItem('gradepoint.theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => {
      if (prev === 'system') return 'light'
      if (prev === 'light') return 'dark'
      return 'system'
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
