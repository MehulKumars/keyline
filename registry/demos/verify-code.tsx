import { VerifyCode } from '@/components/blocks/verify-code'

const wait = () => new Promise((done) => setTimeout(done, 700))

/** 111111 is wrong, 222222 has expired, anything else is right. */
export function ByEmail() {
  return (
    <VerifyCode
      title="Check your email"
      sentTo="noor@example.com"
      onChangeAddress={() => {}}
      onResend={wait}
      onVerify={async (code) => {
        await wait()
        if (code === '111111') return { reason: 'wrong' }
        if (code === '222222') return { reason: 'expired' }
      }}
    />
  )
}

export function WrongCode() {
  return (
    <VerifyCode
      sentTo="+44 7700 900 142"
      onChangeAddress={() => {}}
      onResend={wait}
      onVerify={async () => ({ reason: 'wrong' })}
      defaultProblem={{
        reason: 'wrong',
        message: 'That code is not right. You have 2 tries left, then we send a new one.',
      }}
    />
  )
}

export function ExpiredCode() {
  return (
    <VerifyCode
      title="Check your email"
      sentTo="noor@example.com"
      onResend={wait}
      onVerify={async () => undefined}
      defaultProblem={{ reason: 'expired' }}
    />
  )
}
