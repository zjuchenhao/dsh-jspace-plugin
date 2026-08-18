"""Regression tests for the dsh agent-preset packaging of the J-Space suite.

The preset at agent-presets/j-space/ is a second distribution surface: the
plugin registers the skill provider, the preset carries a complete agent
composition with the skill bundled. These tests guard the packaging so the
preset can never ship stale or broken:

  1. The bundled skill (agent-presets/j-space/skills/j-space) is a byte-identical
     copy of the source tree (j-space/) — regenerate with
     `node scripts/sync-preset.mjs`.
  2. preset.yml carries the display metadata the picker shows.
  3. agent.cordis.yml carries the rows the preset must not lose: the persona,
     the skill-filesystem row pointing at this preset's own skills/ directory,
     the skill tool, and the standard composition's core rows.
  4. package.json ships agent-presets/ and wires the sync/install scripts.

The composition itself is validated by dsh at mount time; these checks only
guard structure and freshness. Standard library only.
"""

import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRESET_DIR = os.path.join(ROOT, "agent-presets", "j-space")
SKILL_SOURCE = os.path.join(ROOT, "j-space")
SKILL_BUNDLE = os.path.join(PRESET_DIR, "skills", "j-space")

# Rows the j-space preset must always carry. The full standard set is implied
# by the derivation policy; these are the ones specific to this preset plus
# the rows the skill text itself depends on.
REQUIRED_MARKERS = [
    "- id: persona",
    "- id: skill-filesystem",
    "- id: tool-skill",
    "- id: tool-bash",
    "- id: tool-fs",
    "- id: tool-goal",
    "- id: planning",
    "- id: compaction",
    "- id: delegation",
    "- id: tool-subagent",
    "- id: tool-workflow",
    "- id: tool-ralph",
    "- id: tool-ask-user",
    "- id: tool-todo",
    "- id: tool-web",
]


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


class PresetBundleTests(unittest.TestCase):
    def test_bundled_skill_matches_source_tree(self):
        """The preset bundle must be a byte-identical copy of j-space/."""
        missing, extra, different = [], [], []
        for base, dirs, names in os.walk(SKILL_SOURCE):
            rel = os.path.relpath(base, SKILL_SOURCE)
            for name in names:
                src = os.path.join(base, name)
                dst = os.path.join(SKILL_BUNDLE, rel, name)
                if not os.path.exists(dst):
                    missing.append(os.path.relpath(dst, SKILL_BUNDLE))
                elif read(src) != read(dst):
                    different.append(os.path.relpath(src, SKILL_SOURCE))
        for base, dirs, names in os.walk(SKILL_BUNDLE):
            rel = os.path.relpath(base, SKILL_BUNDLE)
            for name in names:
                src = os.path.join(SKILL_SOURCE, rel, name)
                if not os.path.exists(src):
                    extra.append(os.path.join(rel, name))
        self.assertEqual(
            (missing, extra, different),
            ([], [], []),
            "preset bundle drifted from j-space/ — run `node scripts/sync-preset.mjs`",
        )

    def test_preset_metadata(self):
        """preset.yml carries the display metadata the picker shows."""
        text = read(os.path.join(PRESET_DIR, "preset.yml"))
        self.assertIn("name:", text)
        self.assertIn("description:", text)
        self.assertIn("order:", text)
        name = next(
            line.split(":", 1)[1].strip()
            for line in text.splitlines()
            if line.startswith("name:")
        )
        self.assertTrue(name, "preset name must not be blank")

    def test_composition_rows(self):
        """agent.cordis.yml carries every row this preset must not lose."""
        text = read(os.path.join(PRESET_DIR, "agent.cordis.yml"))
        for marker in REQUIRED_MARKERS:
            self.assertIn(marker, text, "missing row marker: %s" % marker)

    def test_skill_filesystem_points_at_bundled_skills(self):
        """The skill-filesystem row must resolve this preset's own skills/."""
        text = read(os.path.join(PRESET_DIR, "agent.cordis.yml"))
        self.assertIn("customSkillDirs:", text)
        self.assertIn("new URL('skills/', baseUrl)", text)

    def test_package_manifest_ships_and_wires_the_preset(self):
        """package.json ships agent-presets/ and wires sync + install."""
        import json

        manifest = json.loads(read(os.path.join(ROOT, "package.json")))
        self.assertIn("agent-presets", manifest["files"])
        self.assertIn("scripts", manifest["files"])
        self.assertEqual(manifest["scripts"]["prepare"], "node scripts/sync-preset.mjs")
        self.assertEqual(manifest["scripts"]["postinstall"], "node scripts/install-preset.mjs")


if __name__ == "__main__":
    unittest.main()
