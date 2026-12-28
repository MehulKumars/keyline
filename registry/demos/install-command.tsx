import { InstallCommand } from '@/components/ui/install-command'

export function Package() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <InstallCommand package="@base-ui/react" />
      <p className="text-muted-foreground text-sm">Pick a tool once and the next command follows.</p>
      <InstallCommand package="vitest" dev />
    </div>
  )
}

export function Systems() {
  return (
    <InstallCommand
      className="max-w-xl"
      storageKey="demo-system"
      commands={{
        Homebrew: 'brew install postgresql@17',
        Debian: 'sudo apt install postgresql-17',
        Arch: 'sudo pacman -S postgresql',
        Docker: 'docker run --name db -e POSTGRES_PASSWORD=local -p 5432:5432 -d postgres:17',
      }}
    />
  )
}

export function OneTool() {
  return <InstallCommand className="max-w-xl" commands={{ cargo: 'cargo install ripgrep --locked' }} />
}
