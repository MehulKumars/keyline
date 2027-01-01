import { Button, ChakraProvider, defaultSystem } from '@chakra-ui/react'

export const First = () => (
  <ChakraProvider value={defaultSystem}>
    <Button>Save order</Button>
  </ChakraProvider>
)
