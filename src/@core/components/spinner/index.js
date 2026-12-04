// ** MUI Imports
import Image from 'next/image'
import { useTheme, Box, CircularProgress } from 'src/components/ui/muiBridge'

const FallbackSpinner = ({ sx }) => {
  // ** Hook
  const theme = useTheme()

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'center',
        ...sx
      }}
    >
      <Image
        width={500}
        height={150}
        src={'/images/netquix_logo.png'}
        alt='NetQwix Logo'
        // loading="lazy"
        priority
      />
      <CircularProgress disableShrink sx={{ mt: 6 }} />
    </Box>
  )
}

export default FallbackSpinner
