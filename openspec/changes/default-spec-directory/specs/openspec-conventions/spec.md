# Spec Delta

## MODIFIED Requirements

### Requirement: Project Structure
An OpenSpec project SHALL maintain a consistent directory structure for specifications and changes.

#### Scenario: Initializing project structure
- **WHEN** a new OpenSpec project is initialized
- **THEN** it SHALL have this structure:
```
spec/
├── config.yaml             # Project configuration
├── specs/                  # Current deployed capabilities
│   └── <capability-path>/  # One or more directories for a focused capability
│       ├── spec.md         # WHAT and WHY
│       └── design.md       # HOW (optional, for established patterns)
└── changes/                # Proposed changes
    ├── [change-name]/      # Descriptive change identifier
    │   ├── proposal.md     # Why, what, and impact
    │   ├── tasks.md        # Implementation checklist
    │   ├── design.md       # Technical decisions (optional)
    │   └── specs/          # Complete future state
    │       └── <capability-path>/
    │           └── spec.md # Clean markdown (no diff syntax)
    └── archive/            # Completed changes
        └── YYYY-MM-DD-[name]/
```

## ADDED Requirements

### Requirement: Select one planning directory
The CLI SHALL use the nearest project with a qualifying `spec/` or `openspec/` directory for local discovery on macOS, Linux and Windows. A directory qualifies when it contains a config.yaml or config.yml file, a specs directory or a changes directory.

#### Scenario: Both directories qualify
- **WHEN** both directories qualify in the same project during discovery or initialization
- **THEN** the command fails and identifies both paths before writing any files

#### Scenario: Unrelated test directory
- **WHEN** a project contains tests under `spec/` without qualifying files or folders and an established `openspec/`
- **THEN** the CLI uses `openspec/` and leaves the tests untouched

#### Scenario: Nested Windows project
- **WHEN** a Windows user runs a command from a subdirectory of a legacy project within a new-layout project
- **THEN** the nearer legacy project wins using native path separators

#### Scenario: Consistent commands
- **WHEN** a user creates, validates, shows and archives a change in either layout
- **THEN** each command and its generated guidance use the selected directory for project files, subject to existing store routing
