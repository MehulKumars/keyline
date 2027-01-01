import { Button, Checkbox, Chip, Table, TableBody, TableCell, TableRow } from '@mui/material'
import { make } from '../data'

const tone = { New: 'info', Baking: 'warning', Ready: 'success', Late: 'error' } as const
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table>
    <TableBody>
      {many.map((o) => (
        <TableRow key={o.id}>
          <TableCell>
            <Checkbox slotProps={{ input: { 'aria-label': o.id } }} checked={turn % 2 === 1} />
          </TableCell>
          <TableCell>{o.who}</TableCell>
          <TableCell>
            <Chip size="small" color={tone[o.state]} label={turn % 2 ? 'Seen' : o.state} />
          </TableCell>
          <TableCell>
            <Button variant="outlined" size="small">
              Open
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)
