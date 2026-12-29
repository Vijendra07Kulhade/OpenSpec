# Design

## Context

Initialization uses project-dir.ts, while openspec-root.ts and root-selection.ts independently construct paths. Changing a single constant could create one directory and read another.

## Goals / Non-Goals

Resolve one layout per project or store checkout. Keep the project path in JSON stable. Arbitrary directory names, automatic migration and merging external stores are outside scope.

## Decisions

- Extend existing planning-shape and config checks to inspect both candidates at each ancestor before ascending. Searching all ancestors for the new name first could hide a nearer legacy project. Reject ambiguous roots before any mutation. During init, flag an occupied unrelated destination before adding files.
- Pass the selected directory alongside the project path through configuration, planning, schema, binding and artifact APIs. Use native path joins and output the resolved paths in agent instructions. Global substitutions would also rename unrelated installation paths.
- Give consolidation an explicit project target independent of ordinary discovery. Compare relative paths and file bytes, including hidden files and empty directories. Treat case aliases, links, nested repositories, local checkout state, store routing, invalid configuration and incompatible config aliases as blockers. Keep one preferred config.yaml for identical aliases. A file union preserves more history than choosing one whole tree.
- Build and verify the merged tree in a temporary sibling on the same filesystem. Recheck input snapshots before promotion. Move originals to unique backup names outside discovery, then rename the staged tree to spec/. Keep backups outside tracked project contents where possible and warn about sensitive files. Report all recovery paths.

## Risks / Trade-offs

- Interrupted multi-directory moves → record each move, roll back on failure and surface recovery instructions for incomplete transactions. Refuse concurrent consolidation and advise pausing other writers.
- Existing tests under spec/ → require qualifying markers for discovery and check unrelated contents before consolidation.
- Older clients assume openspec/ → update generated guidance and document the version requirement before teams consolidate.

## Migration Plan

Ship dual discovery before teams adopt the new layout. Existing projects can stay in place. Preview conflicts, resolve them explicitly, then apply. To roll back, save subsequent edits separately and restore both original directories from the reported backup.
