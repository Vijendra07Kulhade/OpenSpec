# Spec Delta

## Purpose

Help users combine two local OpenSpec directories into one working project while preserving the original content for recovery.

## ADDED Requirements

### Requirement: Preview local consolidation
`openspec consolidate [path]` SHALL preview merging the target project's `openspec/` into `spec/` without changing files. The target defaults to the current directory.

#### Scenario: Discover the recovery command
- **WHEN** an ordinary command finds two qualifying directories at the same level
- **THEN** it reports both paths and suggests the preview command for that project

#### Scenario: Inspect a project by path
- **WHEN** both directories qualify in the specified project
- **THEN** the preview lists additions, identical files, conflicts and the backup plan
- **AND** the user sees how to apply a clean plan

### Requirement: Preserve both histories
`openspec consolidate [path] --apply` SHALL recheck both layouts, preserve originals in a separate backup and leave only `spec/` active after a successful merge.

#### Scenario: Compatible trees
- **WHEN** files have unique relative paths or identical contents at matching paths and all checks pass
- **THEN** the combined tree retains every unique file including hidden change metadata and archived changes
- **AND** identical files appear once and the command reports the backup location
- **AND** subsequent commands discover only `spec/`

#### Scenario: Missing source after success
- **WHEN** consolidation runs again with only one qualifying directory
- **THEN** it reports that two layouts are required and leaves files unchanged

### Requirement: Block unsafe consolidation
The CLI SHALL report conflicts and stop before modifying either directory when a safe local merge cannot be established.

#### Scenario: Content conflict
- **WHEN** matching paths differ, configuration aliases disagree, or a file collides with a directory
- **THEN** the command identifies conflicting paths and exits unsuccessfully

#### Scenario: Windows path collision
- **WHEN** two paths differ only by case on Windows
- **THEN** the command reports both paths and blocks the merge

#### Scenario: External state
- **WHEN** either layout contains a store pointer, checkout binding, nested checkout or symbolic link
- **THEN** consolidation identifies the unsupported entry and leaves local and external state unchanged
