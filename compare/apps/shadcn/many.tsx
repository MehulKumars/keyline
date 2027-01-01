import './style.css'
import { make } from '../data'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Table, TableBody, TableCell, TableRow } from './ui/table'

const tone = { New: 'secondary', Baking: 'outline', Ready: 'default', Late: 'destructive' } as const
const many = make(500)
export function Many({ turn }: { turn: number }) {
  return (
    <Table>
      <TableBody>
        {many.map((o) => (
          <TableRow key={o.id}>
            <TableCell>
              <Checkbox aria-label={o.id} checked={turn % 2 === 1} />
            </TableCell>
            <TableCell>{o.who}</TableCell>
            <TableCell>
              <Badge variant={tone[o.state]}>{turn % 2 ? 'Seen' : o.state}</Badge>
            </TableCell>
            <TableCell>
              <Button variant="outline" size="sm">
                Open
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
