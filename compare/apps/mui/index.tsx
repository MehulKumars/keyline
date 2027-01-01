import {
  Button,
  Checkbox,
  Chip,
  Container,
  CssBaseline,
  createTheme,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Snackbar,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
} from '@mui/material'
import { type FormEvent, type ReactNode, useState } from 'react'
import { orders, pickup, sizes, states } from '../data'
import { Hidden } from '../hidden'
import { More, Print } from '../icon'

const theme = createTheme({ colorSchemes: { dark: true }, cssVariables: { colorSchemeSelector: 'class' } })
const tone = { New: 'info', Baking: 'warning', Ready: 'success', Late: 'error' } as const
export const Wrap = ({ children }: { children: ReactNode }) => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    {children}
  </ThemeProvider>
)

function NewOrder() {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(false)
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const empty = !new FormData(e.currentTarget).get('customer')
    setError(empty)
    if (empty) return
    setOpen(false)
    setSaved(true)
  }
  return (
    <>
      <Button variant="contained" onClick={() => setOpen(true)}>
        New order
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} aria-labelledby="new-order" fullWidth maxWidth="xs">
        <form onSubmit={save} noValidate>
          <DialogTitle id="new-order">New order</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                id="customer"
                label="Customer"
                name="customer"
                required
                error={error}
                helperText={error && 'Write who it is for.'}
              />
              <TextField id="size" select label="Size" name="size" defaultValue="Medium">
                {sizes.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
              <FormControlLabel control={<Checkbox name="gift" />} label="Gift wrap" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save order
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Snackbar open={saved} autoHideDuration={5000} onClose={() => setSaved(false)} message="Order saved" />
    </>
  )
}

function Actions({ id }: { id: string }) {
  const [at, setAt] = useState<HTMLElement | null>(null)
  const close = () => setAt(null)
  return (
    <>
      <IconButton
        aria-label={`Actions for ${id}`}
        aria-haspopup="menu"
        aria-expanded={at ? 'true' : undefined}
        size="small"
        onClick={(e) => setAt(e.currentTarget)}
      >
        <More />
      </IconButton>
      <Menu anchorEl={at} open={!!at} onClose={close}>
        <MenuItem onClick={close}>Edit</MenuItem>
        <MenuItem onClick={close}>Duplicate</MenuItem>
        <MenuItem onClick={close}>Delete</MenuItem>
      </Menu>
    </>
  )
}

export function Screen() {
  const [tab, setTab] = useState('open')
  return (
    <Container component="main" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="h4" component="h1" sx={{ mr: 'auto !important' }}>
            Orders
          </Typography>
          <Tooltip title="Print the list" describeChild>
            <IconButton aria-label="Print list">
              <Print />
            </IconButton>
          </Tooltip>
          <NewOrder />
        </Stack>
        <Stack direction="row" useFlexGap spacing={3} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField id="search" label="Search" type="search" />
          <TextField id="status" select label="Status" defaultValue="All" sx={{ width: 160 }}>
            {['All', ...states].map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>
          <FormControlLabel control={<Checkbox />} label="Only late" />
          <FormControlLabel control={<Switch />} label="Compact rows" />
          <RadioGroup row aria-label="Pickup" defaultValue="Noon" name="pickup">
            {pickup.map((p) => (
              <FormControlLabel key={p} value={p} control={<Radio />} label={p} />
            ))}
          </RadioGroup>
        </Stack>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab id="t-open" aria-controls="p-open" label="Open" value="open" />
          <Tab id="t-done" aria-controls="p-done" label="Done" value="done" />
          <Tab id="t-archive" aria-controls="p-archive" label="Archive" value="archive" />
        </Tabs>
        <div role="tabpanel" id="p-open" aria-labelledby="t-open" hidden={tab !== 'open'}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>No.</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Order</TableCell>
                <TableCell>State</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>
                  <Hidden>Actions</Hidden>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>{o.id}</TableCell>
                  <TableCell>{o.who}</TableCell>
                  <TableCell>{o.what}</TableCell>
                  <TableCell>
                    <Chip size="small" color={tone[o.state]} label={o.state} />
                  </TableCell>
                  <TableCell align="right">{o.total}</TableCell>
                  <TableCell>
                    <Actions id={o.id} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div role="tabpanel" id="p-done" aria-labelledby="t-done" hidden={tab !== 'done'}>
          Nothing was picked up yet.
        </div>
        <div role="tabpanel" id="p-archive" aria-labelledby="t-archive" hidden={tab !== 'archive'}>
          The archive is empty.
        </div>
      </Stack>
    </Container>
  )
}
