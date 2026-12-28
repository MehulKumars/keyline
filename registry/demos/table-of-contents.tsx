import { TableOfContents, type TocItem } from '@/components/blocks/table-of-contents'
import { Prose } from '@/components/ui/prose'

const items: TocItem[] = [
  { id: 'feed', label: 'Feed the starter' },
  { id: 'mix', label: 'Mix and rest' },
  { id: 'folds', label: 'Four folds', level: 3 },
  { id: 'night', label: 'A night in the cold' },
  { id: 'bake', label: 'Bake' },
]

/** Scroll: the line moves with the section you are in. Under 1024px it is a bar with a menu. */
export function BesideText() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16 lg:pt-14">
      <TableOfContents items={items} className="lg:sticky lg:top-14 lg:order-last lg:self-start" />
      <Prose className="max-lg:pt-8">
        <h2 id="feed">Feed the starter</h2>
        <p>
          The evening before, mix one spoon of starter with 60 g of flour and 60 g of water. Leave it on the
          counter with a loose lid. It is ready when a drop of it floats.
        </p>
        <p>In a cold kitchen this takes ten hours. In summer it can take four, so start later.</p>
        <h2 id="mix">Mix and rest</h2>
        <p>
          Put 500 g of flour and 350 g of water in a bowl, and mix until no flour is dry. Wait forty minutes.
          Then add the starter and 10 g of salt, and squeeze them in with wet hands.
        </p>
        <h3 id="folds">Four folds</h3>
        <p>
          Every half hour, lift one side of the dough and lay it over the other. Turn the bowl and do it
          again, four sides in all. After the fourth round the dough holds its shape for a moment before it
          sinks.
        </p>
        <h2 id="night">A night in the cold</h2>
        <p>
          Shape it, put it in a floured basket and into the fridge. Eight hours is enough, two days is fine.
          The cold makes it easier to cut and gives it more taste.
        </p>
        <h2 id="bake">Bake</h2>
        <p>
          Heat a heavy pot in the oven at 250 °C for forty minutes. Tip the loaf in, cut it once, and put the
          lid on. Take the lid off after twenty minutes, and give it twenty more.
        </p>
        <p>It sings when it cools. Do not cut it until it stops.</p>
      </Prose>
    </div>
  )
}
