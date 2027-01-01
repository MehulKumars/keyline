import './style.css'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { make } from '../data'

const tone = { New: 'info', Baking: 'warning', Ready: 'success', Late: 'destructive' } as const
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
