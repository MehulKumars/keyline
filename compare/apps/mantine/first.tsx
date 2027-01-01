import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { Button, createTheme, MantineProvider } from '@mantine/core'

const theme = createTheme({})
export const First = () => (
  <MantineProvider theme={theme}>
    <Button>Save order</Button>
  </MantineProvider>
)
