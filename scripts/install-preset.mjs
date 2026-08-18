#!/usr/bin/env node
// install-preset — install the bundled j-space agent preset into the DeepSeek
// Harness home's preset root ($DSH_HOME/.agent-presets).
//
// dsh-agent-presets always appends <dshHome>/.agent-presets as a user trust
// root (includeUserRoot defaults to true), and its discovery re-reads the
// roots on every call — so this is the supported way a third-party package
// surfaces a preset: no restart needed, and it appears in the web GUI's
// agent-preset picker immediately.
//
// The package's postinstall hook runs this script on install; it can also be
// run manually (e.g. when pnpm blocks build scripts of dependencies):
//   node node_modules/dsh-j-space/scripts/install-preset.mjs [--force]
// or from this repository:
//   node scripts/install-preset.mjs [--force]
//
// Idempotent: an existing copy is left untouched unless --force is given.
// Exit 1 when the bundled preset is missing — a broken package should fail
// loudly rather than ship a silently empty preset.

import { cp } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'agent-presets', 'j-space');
const FORCE = process.argv.includes('--force');

function expandHome(path) {
  if (path === '~') return homedir();
  if (path.startsWith('~/') || path.startsWith('~\\')) return join(homedir(), path.slice(2));
  return path;
}

function resolveDshHome() {
  // Mirrors @deepseek-ai/dsh-home-paths: $DSH_HOME when set, else ~/.dsh.
  const configured = process.env.DSH_HOME;
  const home =
    configured !== undefined && configured.trim() !== ''
      ? expandHome(configured)
      : join(homedir(), '.dsh');
  return resolve(home);
}

if (!existsSync(SOURCE)) {
  console.error(`install-preset: bundled preset not found at ${SOURCE}`);
  process.exit(1);
}

const target = join(resolveDshHome(), '.agent-presets', 'j-space');

if (existsSync(target) && !FORCE) {
  console.log(`install-preset: j-space preset already installed at ${target} (use --force to replace it)`);
} else {
  mkdirSync(dirname(target), { recursive: true });
  cp(SOURCE, target, { recursive: true, force: true });
  console.log(`install-preset: installed j-space preset -> ${target}`);
  console.log('install-preset: the preset roster re-reads its roots on every call, so the');
  console.log('install-preset: preset is visible in the agent-preset picker without a restart.');
}
