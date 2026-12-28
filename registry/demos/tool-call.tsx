import { ToolCall, ToolCallList } from '@/components/ui/tool-call'

/** A bakery's order book: one step open, one failed, one still going. */
export function Steps() {
  return (
    <ToolCallList className="max-w-xl">
      <ToolCall
        status="done"
        title="Searched the orders"
        detail="rye, Saturday"
        time="0.4 s"
        input={{ product: 'rye loaf', day: '2027-01-09' }}
        output={'14 orders, 31 loaves\n3 of them ask for sliced'}
        defaultOpen
      />
      <ToolCall
        status="done"
        title="Read the recipe"
        detail="recipes/rye-sourdough.md"
        time="0.1 s"
        input="recipes/rye-sourdough.md"
        output="Makes 12 loaves. Starter 1.8 kg, rye flour 5.4 kg, water 4.3 kg, salt 110 g."
      />
      <ToolCall
        status="failed"
        title="Checked the flour stock"
        time="10 s"
        input={{ item: 'rye flour' }}
        error="The storeroom list did not answer in 10 seconds. The amounts below assume there is enough."
      />
      <ToolCall status="running" title="Writing the baking plan" />
    </ToolCallList>
  )
}
