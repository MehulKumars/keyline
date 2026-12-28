import { ApiReference } from '@/components/blocks/api-reference'

export function BookBerth() {
  return (
    <ApiReference
      title="Book a berth"
      description="Holds a berth for 30 minutes and answers with the price. Pay within that time to keep it."
      method="POST"
      baseUrl="https://api.harbour.example"
      path="/v1/harbours/{harbour}/bookings"
      parameters={[
        {
          name: 'harbour',
          in: 'path',
          type: 'text',
          required: true,
          description: 'Short name of the harbour, as in the list of harbours.',
        },
        {
          name: 'Idempotency-Key',
          in: 'header',
          type: 'text',
          description:
            'Any unique text. Sending the same key again gives the first booking, not a second one.',
        },
        {
          name: 'length_m',
          in: 'body',
          type: 'number',
          required: true,
          description: 'Length of the boat over everything, in metres.',
        },
        {
          name: 'arrive',
          in: 'body',
          type: 'date',
          required: true,
          description: 'First night, in the time zone of the harbour.',
        },
        { name: 'nights', in: 'body', type: 'whole number', default: '1', description: 'From 1 to 28.' },
        {
          name: 'power',
          in: 'body',
          type: 'text',
          default: 'none',
          description: 'Shore power on the pontoon.',
          options: ['none', '16a', '32a'],
        },
      ]}
      requests={{
        curl: `curl https://api.harbour.example/v1/harbours/falmouth/bookings \\
  -H "Authorization: Bearer $HARBOUR_KEY" \\
  -H "Idempotency-Key: marigold-nov-14" \\
  --json '{
    "length_m": 9.4,
    "arrive": "2026-11-14",
    "nights": 2,
    "power": "16a"
  }'`,
        JavaScript: `const answer = await fetch(
  'https://api.harbour.example/v1/harbours/falmouth/bookings',
  {
    method: 'POST',
    headers: {
      Authorization: \`Bearer \${process.env.HARBOUR_KEY}\`,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'marigold-nov-14',
    },
    body: JSON.stringify({
      length_m: 9.4,
      arrive: '2026-11-14',
      nights: 2,
      power: '16a',
    }),
  },
)
const booking = await answer.json()`,
        Python: `import os, httpx

booking = httpx.post(
    "https://api.harbour.example/v1/harbours/falmouth/bookings",
    headers={
        "Authorization": f"Bearer {os.environ['HARBOUR_KEY']}",
        "Idempotency-Key": "marigold-nov-14",
    },
    json={
        "length_m": 9.4,
        "arrive": "2026-11-14",
        "nights": 2,
        "power": "16a",
    },
).json()`,
      }}
      responses={[
        {
          status: 201,
          title: 'The berth is held',
          body: `{
  "id": "bkg_7Qm2xT",
  "berth": 23,
  "arrive": "2026-11-14",
  "nights": 2,
  "price": { "amount": 6400, "currency": "GBP" },
  "held_until": "2026-11-02T16:42:00Z"
}`,
        },
        {
          status: 409,
          title: 'No berth of this length is free on those nights',
          body: `{
  "error": "no_berth_free",
  "message": "Nothing over 9.4 m is free on 15 November.",
  "next_free": "2026-11-16"
}`,
        },
        {
          status: 422,
          title: 'A value is missing or not allowed',
          body: `{
  "error": "invalid_value",
  "field": "nights",
  "message": "nights must be from 1 to 28."
}`,
        },
      ]}
    />
  )
}

export function Delete() {
  return (
    <ApiReference
      title="Cancel a booking"
      description="Frees the berth at once. Money comes back only when the first night is more than 48 hours away."
      method="DELETE"
      baseUrl="https://api.harbour.example"
      path="/v1/bookings/{booking}"
      parameters={[
        {
          name: 'booking',
          in: 'path',
          type: 'text',
          required: true,
          description: 'The id from when it was made. It starts with bkg_.',
        },
      ]}
      requests={{
        curl: `curl -X DELETE https://api.harbour.example/v1/bookings/bkg_7Qm2xT \\
  -H "Authorization: Bearer $HARBOUR_KEY"`,
      }}
      responses={[
        { status: 204, title: 'The booking is cancelled' },
        { status: 404, title: 'There is no booking with this id', body: `{ "error": "not_found" }` },
      ]}
    />
  )
}
