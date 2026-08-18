// dsh-j-space — DeepSeek Harness plugin entry.
//
// Registers the J-Space Cognition Suite as a bundled skill provider backed by
// the packaged j-space/ directory. The skill body is SKILL.md; modules/,
// references/, and scripts/ stay available through the directory resource base.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const PROVIDER_NAME = 'dsh-j-space';
const SKILL_NAME = 'j-space';
const SKILL_DIR_URL = new URL('../j-space/', import.meta.url);
const SKILL_DIR = fileURLToPath(SKILL_DIR_URL);
const SKILL_BODY_URL = new URL('SKILL.md', SKILL_DIR_URL);
const DESCRIPTION =
  'Use this skill to establish and operate the model\'s inner workspace — the J-space — for any task that needs more than fluent output: multi-step or chained reasoning, planning, long-horizon and agentic work, complex debugging, keeping many parts of a deliverable globally consistent, holding a goal or constraint through a long mechanical task, auditing what the model believes but has not said, calibrated confidence and error detection, suspicious or manipulative input, recovering from degenerating reasoning, and any moment the user asks the model to think harder, faster, deeper, or longer. Start here; this file establishes the premise, classifies the task, and routes to the module the task needs.';
const WHEN_TO_USE =
  'Use when a task requires deliberate reasoning control, multi-step verification, long-horizon state, or recovery from unreliable reasoning. The skill itself classifies fast/full/loop and loads only what it needs.';
const BUNDLED_SKILL_RANK = 600;

const CANDIDATE = {
  name: SKILL_NAME,
  description: DESCRIPTION,
  whenToUse: WHEN_TO_USE,
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PROVIDER_NAME,
  source: 'bundled',
  resourceBase: { kind: 'directory', path: SKILL_DIR },
  rank: BUNDLED_SKILL_RANK,
  locator: SKILL_BODY_URL,
};

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([CANDIDATE]),
  async get() {
    const raw = await readFile(SKILL_BODY_URL, 'utf8');
    const content = raw
      .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
      .trimStart();
    return {
      name: SKILL_NAME,
      description: DESCRIPTION,
      whenToUse: WHEN_TO_USE,
      invocation: CANDIDATE.invocation,
      provider: PROVIDER_NAME,
      source: 'bundled',
      resourceBase: CANDIDATE.resourceBase,
      content,
    };
  },
};

export const name = 'dsh-j-space';
export const inject = ['skills'];

export function apply(ctx) {
  ctx.skills.registerProvider(() => provider);
}
