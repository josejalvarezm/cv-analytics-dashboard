import { Container, Grid, Box, AppBar, Toolbar, Typography, Alert, IconButton, Stack } from '@mui/material'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import GitHubIcon from '@mui/icons-material/GitHub'
import LanguageIcon from '@mui/icons-material/Language'
import ArticleIcon from '@mui/icons-material/Article'
import { useRealtimeAnalytics } from '../hooks/useRealtimeAnalytics'
import { LiveFeed } from './LiveFeed'
import { MatchTypeChart } from './MatchTypeChart'
import { QueryVolumeChart } from './QueryVolumeChart'
import { SessionViewer } from './SessionViewer'

const SOCIAL_LINKS = [
  { icon: LinkedInIcon, href: 'https://linkedin.com/in/jose-joaquin-alvarez-munoz-5330b72a', label: 'LinkedIn' },
  { icon: GitHubIcon, href: 'https://github.com/josejalvarezm', label: 'GitHub' },
  { icon: LanguageIcon, href: 'https://{YOUR_DOMAIN}', label: 'Portfolio' },
  { icon: ArticleIcon, href: 'https://blog.{YOUR_DOMAIN}', label: 'Blog' },
]

/**
 * Main analytics dashboard component
 * Displays real-time CV chatbot analytics with multiple visualizations
 */
export function Dashboard() {
  const { records, loading, error } = useRealtimeAnalytics()

  const stats = {
    total: records.length,
    fullMatches: records.filter((r) => r.matchType === 'full').length,
    avgScore:
      records.length > 0
        ? Math.round(
            (records.reduce((sum, r) => sum + r.matchScore, 0) / records.length) * 10
          ) / 10
        : 0,
    uniqueSessions: new Set(records.map((r) => r.sessionId)).size,
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            CV Chatbot Analytics
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mr: 2 }}>
            {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
              <IconButton
                key={label}
                component="a"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{ 
                  color: 'white',
                  '&:hover': { 
                    color: '#90caf9',
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  }
                }}
                title={label}
              >
                <Icon fontSize="small" />
              </IconButton>
            ))}
          </Stack>
          <Typography variant="body2">{records.length} queries</Typography>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 3, flex: 1 }}>
        {/* Connection Error Alert */}
        {error && <Alert severity="error">{error}</Alert>}

        {/* Stats Grid */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Box
              sx={{
                p: 2,
                backgroundColor: '#e3f2fd',
                borderRadius: 1,
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" color="primary">
                {stats.total}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Total Queries
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box
              sx={{
                p: 2,
                backgroundColor: '#c8e6c9',
                borderRadius: 1,
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ color: '#388e3c' }}>
                {stats.fullMatches}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Full Matches
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box
              sx={{
                p: 2,
                backgroundColor: '#fff9c4',
                borderRadius: 1,
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ color: '#f57f17' }}>
                {stats.avgScore}%
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Avg Score
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box
              sx={{
                p: 2,
                backgroundColor: '#f3e5f5',
                borderRadius: 1,
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ color: '#7b1fa2' }}>
                {stats.uniqueSessions}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Sessions
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Charts and Feed */}
        <Grid container spacing={3}>
          {/* Live Feed */}
          <Grid item xs={12} md={6}>
            <LiveFeed records={records} loading={loading} error={error} />
          </Grid>

          {/* Match Type Chart */}
          <Grid item xs={12} md={6}>
            <MatchTypeChart records={records} loading={loading} />
          </Grid>

          {/* Query Volume Chart */}
          <Grid item xs={12} md={6}>
            <QueryVolumeChart records={records} loading={loading} />
          </Grid>

          {/* Session Tracker */}
          <Grid item xs={12} md={6}>
            <SessionViewer records={records} loading={loading} />
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default Dashboard
