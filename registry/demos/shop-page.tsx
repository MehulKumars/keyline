import { ShopPage } from '@/components/pages/shop-page'
import { toast } from '@/components/ui/toast'

/** Put a hook in the basket, then open it at the top right. */
export function WholePage() {
  return <ShopPage onCheckout={() => toast('The checkout opens here')} />
}
