import { useEffect, useRef, useState } from 'react'
import { Chat, type ChatMessage } from '@/components/blocks/chat'

const answer = `For 105 hydraulic brakes the lever screw is a **T10** and the bleed port at the caliper takes a **7 mm** spanner [1].

- Take the pads out first and put a bleed block in
- Push the oil up from the caliper, never down from the lever
- Close the port at 4 to 6 Nm [2]

If you want the job on the ticket, paste this into the work field:

\`\`\`ticket
Bleed front and rear, mineral oil
Bleed port 4-6 Nm
Pads: check for oil before refitting
\`\`\`

After that, hold the lever for ten seconds. It should not move closer to the bar.`

const sources = [
  { title: 'Dealer manual, road disc brakes', href: '#manual', from: 'Your documents' },
  { title: 'Torque table on the workshop wall', href: '#torque', from: 'Your documents' },
]

const start: ChatMessage[] = [
  {
    id: '1',
    role: 'person',
    text: 'Which tools and torque for a 105 brake bleed?',
    files: [{ id: 'f1', name: 'orbea-caliper.jpg' }],
  },
  { id: '2', role: 'assistant', text: answer, sources },
]

/** A stand-in that types an answer. Replace it with your own stream. */
function useFakeAssistant(first: ChatMessage[]) {
  const [messages, setMessages] = useState(first)
  const [status, setStatus] = useState<'idle' | 'waiting' | 'streaming'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const stop = () => {
    clearTimeout(timer.current)
    setStatus('idle')
  }
  const reply = (history: ChatMessage[]) => {
    setMessages(history)
    setStatus('waiting')
    const id = String(Date.now())
    const words = answer.split(/(?<=\s)/)
    const write = (n: number) => {
      setStatus('streaming')
      setMessages([...history, { id, role: 'assistant', text: words.slice(0, n).join(''), sources }])
      timer.current = n < words.length ? setTimeout(() => write(n + 2), 40) : setTimeout(stop, 0)
    }
    timer.current = setTimeout(() => write(1), 900)
  }
  return {
    messages,
    status,
    onStop: stop,
    onSend: (text: string, files: File[]) =>
      reply([
        ...messages,
        {
          id: `p${messages.length}`,
          role: 'person',
          text,
          files: files.map((f) => ({ id: f.name, name: f.name })),
        },
      ]),
    onRetry: (id: string) =>
      reply(
        messages.slice(
          0,
          messages.findIndex((m) => m.id === id),
        ),
      ),
  }
}

export function WorkshopHelper() {
  return (
    <div className="flex h-[40rem] rounded-lg border">
      <Chat
        {...useFakeAssistant(start)}
        accept="image/*,.pdf"
        placeholder="Ask about a repair"
        waitingLabel="Looking through 2 manuals"
        footer="Answers come from the manuals you added. Check torque values before you use them."
      />
    </div>
  )
}

export function FirstQuestion() {
  return (
    <div className="flex h-[28rem] rounded-lg border">
      <Chat
        {...useFakeAssistant([])}
        placeholder="Ask about a repair"
        empty={
          <div className="grid gap-1">
            <h2 className="font-semibold text-xl">What is on the stand?</h2>
            <p className="text-muted-foreground text-sm">
              It reads the manuals and the past jobs of this workshop, and nothing else.
            </p>
          </div>
        }
        suggestions={[
          'Which chain fits a 10 speed Tiagra from 2016?',
          'What did we do to the Brompton last time?',
          'Write a text to say the spokes are late',
        ]}
      />
    </div>
  )
}

export function StillWriting() {
  return (
    <div className="flex h-96 rounded-lg border">
      <Chat
        messages={[
          { id: '1', role: 'person', text: 'Write the ticket for the brake bleed.' },
          {
            id: '2',
            role: 'assistant',
            text: 'Here it is, with the torque from your wall chart:\n\n```ticket\nBleed front and rear, mineral oil\nBleed port 4-6',
          },
        ]}
        status="streaming"
        onSend={() => {}}
        onStop={() => {}}
      />
    </div>
  )
}

export function LostConnection() {
  return (
    <div className="flex h-96 rounded-lg border">
      <Chat
        messages={[
          { id: '1', role: 'person', text: 'What did we do to the Brompton last time?' },
          {
            id: '2',
            role: 'assistant',
            text: 'In August Tomasz changed the chain and',
            error: 'The connection dropped halfway. Nothing was lost, ask for the answer again.',
          },
        ]}
        onSend={() => {}}
        onStop={() => {}}
        onRetry={() => {}}
      />
    </div>
  )
}
