import { createContext, useContext } from 'react'

const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  // Always use light theme (AWS-inspired enterprise UI)
  const theme = 'light'

  // Dummy toggle to avoid breaking components that expect it
  function toggle() {}

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}