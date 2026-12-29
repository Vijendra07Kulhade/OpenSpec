# Proposal

## Why

New projects should collect their planning files under the shorter `spec/` path. Existing projects need to keep their history and configuration together when their users upgrade the CLI.

## What Changes

- Initialize new projects under `spec/`, keeping `config.yaml`, `specs/` and `changes/archive/` in their current relative locations.
- Continue using established `openspec/` projects in place. Resolve one directory for all reads, writes, and generated guidance.
- Stop ordinary commands when both layouts qualify. Offer `openspec consolidate [path]` to preview a merge into `spec/` and `--apply` to execute it. Preserve a backup and block conflicting content.
- Preserve the `openspec` command, global settings and registered checkout locations.

## Capabilities

### New Capabilities

- `cli-consolidate` combines two local planning directories into `spec/` after a preview.

### Modified Capabilities

- `openspec-conventions` defines the default layout and compatibility rules.
- `cli-init` creates the new layout and extends existing projects in place.
- `config-loading` discovers configuration in the selected directory.
- `cli-list` lists changes and specs from that same directory.
- `store-checkout-binding` keeps checkout settings and local state with the selected project.

## Impact

CLI commands, schema lookup, store setup, workflow instructions, documentation and tests must agree on the directory. Scripts assuming a fixed path for newly initialized projects will need to use the new layout. Existing projects require no migration.
