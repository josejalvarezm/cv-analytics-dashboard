import { useState, useEffect, useRef } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Box, CircularProgress, Typography, Alert } from '@mui/material'
import { Dashboard } from './components/Dashboard'

// Turnstile site key - replace with your actual key from Cloudflare dashboard
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''

// Create Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#fafafa',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 500,
    },
  },
})

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string
        callback: (token: string) => void
        'error-callback'?: () => void
        size?: 'invisible' | 'compact' | 'normal'
      }) => string
      remove: (widgetId: string) => void
    }
    onTurnstileLoad?: () => void
  }
}

/**
 * Main App component with Turnstile protection
 */
export function App() {
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    // Skip Turnstile if no site key configured
    if (!TURNSTILE_SITE_KEY) {
      setVerified(true)
      setLoading(false)
      return
    }

    const initTurnstile = () => {
      if (window.turnstile && containerRef.current && !widgetIdRef.current) {
        try {
          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: TURNSTILE_SITE_KEY,
            size: 'invisible',
            callback: () => {
              setVerified(true)
              setLoading(false)
            },
            'error-callback': () => {
              setError(true)
              setLoading(false)
            },
          })
        } catch (e) {
          console.error('Turnstile render error:', e)
          // Allow access on error
          setVerified(true)
          setLoading(false)
        }
      }
    }

    // Small delay to ensure DOM is ready
    const initTimeout = setTimeout(() => {
      if (window.turnstile) {
        initTurnstile()
      } else {
        window.onTurnstileLoad = initTurnstile
      }
    }, 100)

    // Timeout fallback
    const fallbackTimeout = setTimeout(() => {
      if (loading) {
        setVerified(true)
        setLoading(false)
      }
    }, 5000)

    return () => {
      clearTimeout(initTimeout)
      clearTimeout(fallbackTimeout)
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
      }
    }
  }, [loading])

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            gap: 2,
          }}
        >
          <CircularProgress />
          <Typography color="textSecondary">Verifying...</Typography>
          <div ref={containerRef} />
        </Box>
      </ThemeProvider>
    )
  }

  if (error) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            p: 3,
          }}
        >
          <Alert severity="error">
            Security verification failed. Please refresh the page.
          </Alert>
        </Box>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {verified ? <Dashboard /> : null}
    </ThemeProvider>
  )
}

export default App
