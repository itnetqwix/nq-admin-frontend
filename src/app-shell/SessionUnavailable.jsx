import { Box, Button, Stack, Typography } from 'src/components/ui/muiBridge'

/** Shown when the profile could not be loaded for a reason that is not "you are signed out". */
export default function SessionUnavailable({ onRetry, onSignOut }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
      <Box role='alert' sx={{ maxWidth: 420, textAlign: 'center' }}>
        <Typography variant='h6' sx={{ mb: 1 }}>
          Can&apos;t reach NetQwix
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2.5 }}>
          You are still signed in. The server did not answer, so try again in a moment.
        </Typography>
        <Stack direction='row' spacing={1} justifyContent='center'>
          <Button variant='contained' onClick={onRetry}>
            Try again
          </Button>
          <Button variant='outlined' onClick={onSignOut}>
            Sign out
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
