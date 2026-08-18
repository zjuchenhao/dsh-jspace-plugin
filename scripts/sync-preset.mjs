#!/usr/bin/env node
// sync-preset — regenerate the preset's bundled skill directory.
//
// agent-presets/j-space/skills/j-space is a checked-in generated artifact: the
// j-space skill ships INSIDE the preset so the preset stays self-contained
// wherever it is installed (copied into $DSH_HOME/.agent-presets, or left in
// the package). Its only source of truth is j-space/ at the repository root.
//
// Run this after editing anything under j-space/. tests/test_preset_bundle.py
// enforces freshness in CI, and package.json's `prepare` hook runs it on
// install/publish so the bundle can never go stale in a released package.

import { cp, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'j-space');
const TARGET = join(ROOT, 'agent-presets', 'j-space', 'skills', 'j-space');

await rm(TARGET, { recursive: true, force: true });
await cp(SOURCE, TARGET, { recursive: true, force: true });
console.log(`sync-preset: bundled ${SOURCE} -> ${TARGET}`);
