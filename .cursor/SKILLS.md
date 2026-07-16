# Skills

Shared AI agent skills are vendored into this repo through the
[`ai-skills`](https://github.com/tennisgazelle/ai-skills) catalog, mounted as a
git submodule.

## Layout

| Path | Role |
|------|------|
| [`.agents/ai-skills`](../.agents/ai-skills) | The submodule (canonical skill sources). |
| [`.agents/skills/`](../.agents/skills) | One relative symlink per global skill → `../ai-skills/skills/<name>`. Cursor and Codex read this. |
| [`.claude/skills`](../.claude/skills) | Symlink → `../.agents/skills`, so Claude Code discovers the same skills. |

## Working with the submodule

```bash
# Fresh clone of this repo:
git submodule update --init

# Re-wire symlinks after adding/removing skills upstream:
./.agents/ai-skills/scripts/install-into-repo.sh

# Pull the latest catalog:
git submodule update --remote .agents/ai-skills
./.agents/ai-skills/scripts/install-into-repo.sh
```

The install script is safe to re-run: it updates stale symlinks, prunes links for
removed skills, and never touches real (repo-local) skill directories.

## Available skills

`create-release`, `make-pr-body`, `pr-body`, `doc-audit`, `test-coverage-gap`,
`branch-reconcile`, `log-triage`. See the submodule's
[`CATALOG.md`](../.agents/ai-skills/CATALOG.md) for descriptions.

The `doc-audit` skill was run against this repo; its remediation list is in
[DOC-AUDIT.md](DOC-AUDIT.md).
