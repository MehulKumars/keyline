#!/usr/bin/env node
/** Runs the setup from the repository. People use the bundled dist/setup.mjs. */
import { join } from 'node:path'
import { load } from '../src/load.ts'
import { main } from '../src/main.ts'

process.exitCode = main(
  load(join(import.meta.dirname, '../../..')),
  process.argv.slice(2),
  join(import.meta.dirname, '../dist/fonts'),
)
