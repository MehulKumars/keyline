# Small shop

For someone who sells between one and about fifty things, made or chosen by them.

## Settle first

- **Who buys, and what do they worry about?** Does it fit, does it last, when is it here, can I send it back.
- **The one job:** put the right thing in the basket and know the full price.
- **Which one product opens the shop?** The one you would hand to a friend.
- **What is real?** Photos, measures, stock, delivery times and costs, the way to return things, the payment provider.

## Theme

Awning, warm and local: a bakery, a potter, a garden centre. Take Enamel, which `shop-page` is drawn for, when the shop should be loud, and Plumb for furniture and design, where the photos speak first.

## Parts, screen by screen

| Screen | Parts |
|---|---|
| Shop | `shop-page`: `site-header` with the basket, `product-detail` for the one that opens, `description-list` for measures, `product-list`, `site-footer` |
| One product | `product-detail`, `description-list`, `questions` for care and returns |
| Basket | `sheet` with `basket`, so people stay where they were |
| Pay | `checkout` on its own page without the menu. The provider's card fields go in its payment slot |
| After | `order-status`, and the receipt mail from [email](../email.md) |
| Must be there | `contact-page`, `legal-page` for terms, returns and privacy, `not-found-page` |

`announcement-bar` is for real news, such as the last day to order before a holiday. `cookie-notice` is needed only when you store something the shop does not need to work.

## Leave out

- A slogan before the first product
- Stock pressure, countdowns and "someone just bought this"
- A search field for twelve things
- Making an account before paying
- `rating`, until real buyers have left some

## Write first

1. For each thing: what it is, how large, what it is made of, what it is not good for.
2. One sentence on delivery with a day in it: "Order before noon, and it comes on Thursday."
3. How to send something back, in three steps.

## States people forget

- Sold out, the last one, and sold out while it was in the basket
- An option that is gone while the others are there
- An address you do not deliver to: say so before the card fields
- Payment fails or takes long: say if money was taken
- Pressing Pay twice makes one order

## Check

- **Code:** `check_code` on every file. Usual findings here: `image-size`, `image-alt`, `two-primaries`.
- **Pictures:** price, delivery and the button are seen together with the product, on the phone too.
- **Keyboard:** choose an option, put it in the basket, change the amount, pay with test data.

## Prompt

```text
Build my small shop with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/small-shop.md there. Theme: [Awning, Enamel or Plumb].

I sell: [...]. The first product people should see: [...]
Products: [file or list with name, price, options, measures, stock]
Photos: [folder]. Delivery: [where, how long, what it costs]. Returns: [...]
Payment provider: [name, or "not chosen", then leave the payment slot marked]

Start from the shop-page part, then basket, checkout and order-status.
Never build card fields yourself. No reviews and no stock pressure. Legal texts stay as clear
placeholders until I give you checked ones. Run the checker, take the four pictures of each
screen, buy one thing with test data by keyboard, and fix what you find.
```
