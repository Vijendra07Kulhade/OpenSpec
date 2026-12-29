# Spec Delta

## MODIFIED Requirements

### Requirement: Directory Creation

The command SHALL create the OpenSpec directory structure with config file. Here `<root>` is the selected OpenSpec directory, defaulting to `spec` for new projects.

#### Scenario: Creating OpenSpec structure

- **WHEN** `openspec init` is executed in a new project
- **THEN** create the following directory structure:
```
spec/
├── config.yaml
├── specs/
└── changes/
    └── archive/
```

#### Scenario: Extend a legacy project
- **WHEN** the user runs `openspec init` in a project with only an established `openspec/` layout
- **THEN** initialization uses that directory and preserves its configuration and history
- **AND** no parallel `spec/` directory is created

### Requirement: AI Tool Configuration

The command SHALL configure AI coding assistants with skills and slash commands using a searchable multi-select experience.

#### Scenario: Prompting for AI tool selection

- **WHEN** interactive setup requires tool selection
- **THEN** show the welcome screen only for a new project using project skills
- **AND** skip the welcome screen when `<root>/` already exists
- **AND** present a searchable multi-select that shows all available tools
- **AND** mark already configured tools with "(configured ✓)" indicator
- **AND** pre-select configured tools for easy refresh
- **AND** sort configured tools to appear first in the list
- **AND** allow filtering by typing to search

#### Scenario: Selecting tools to configure

- **WHEN** user selects tools and confirms
- **THEN** generate skills in `.<tool>/skills/` directory for each selected tool
- **AND** generate slash commands for each selected tool with a command adapter, at that adapter's own path (for example `.claude/commands/opsx/<id>.md` or `.cursor/commands/opsx-<id>.md`)
- **AND** create `<root>/config.yaml` with default schema setting

### Requirement: Safety Checks
The command SHALL perform safety checks to prevent overwriting existing structures and ensure proper permissions.

#### Scenario: Detecting existing initialization
- **WHEN** the `<root>/` directory already exists
- **THEN** inform the user that OpenSpec is already initialized, skip recreating the base structure, and enter an extend mode
- **AND** continue to the AI tool selection step so additional tools can be configured
- **AND** display the existing-initialization error message only when the user declines to add any AI tools

### Requirement: Additional AI Tool Initialization
`openspec init` SHALL allow users to add configuration files for new AI coding assistants after the initial setup.

#### Scenario: Configuring an extra tool after initial setup
- **GIVEN** an `<root>/` directory already exists and at least one AI tool file is present
- **WHEN** the user runs `openspec init` and selects a different supported AI tool
- **THEN** generate that tool's configuration files with OpenSpec markers the same way as during first-time initialization
- **AND** leave existing tool configuration files unchanged except for managed sections that need refreshing
- **AND** exit with code 0 and display a success summary highlighting the newly added tool files

### Requirement: Config File Generation

The command SHALL create an OpenSpec config file with schema settings.

#### Scenario: Creating config.yaml

- **WHEN** initialization completes
- **AND** neither `<root>/config.yaml` nor `<root>/config.yml` exists
- **THEN** create `<root>/config.yaml` with default schema setting
- **AND** display config location in output

#### Scenario: Preserving existing config.yaml

- **WHEN** initialization runs in extend mode
- **AND** `<root>/config.yaml` or `<root>/config.yml` already exists
- **THEN** preserve existing settings and comments except for settings the user explicitly changes
- **AND** display "(exists)" indicator in output

### Requirement: Artifact Language Configuration

The command SHALL let users configure the artifact language during initialization without changing existing project guidance.

#### Scenario: Configuring language for a new project

- **WHEN** the user runs `openspec init --language <language>` and no OpenSpec config exists
- **THEN** create `<root>/config.yaml` with context instructing agents to write artifacts in the selected language
- **AND** keep OpenSpec structural headings and `SHALL`/`MUST` requirement keywords in English
- **AND** make the language context available to artifact instructions

#### Scenario: Protecting existing project context

- **WHEN** the user runs `openspec init --language <language>` and an OpenSpec config already exists without the same generated language guidance
- **THEN** fail before changing project files
- **AND** direct the user to edit the existing config context

#### Scenario: Rejecting an unsafe language value

- **WHEN** the `--language` value is empty, multiline, contains control characters, or would exceed the project context size limit
- **THEN** fail before creating OpenSpec files
- **AND** explain why the value is invalid

#### Scenario: Language config cannot be written

- **WHEN** the user runs `openspec init --language <language>` and the new config cannot be written
- **THEN** fail instead of reporting successful initialization
- **AND** avoid creating unrelated tool files when writability can be determined in advance

### Requirement: Init in a project with a dedicated store checkout

The command SHALL install agent integrations in a project whose config declares `store: { id, checkout: dedicated }` whether or not the project directory has a store checkout binding. It SHALL NOT create a local planning root, a binding, or a checkout in that project.

#### Scenario: Dedicated project with no binding

- **WHEN** `openspec init` runs at the root of a project that declares a dedicated store checkout and has no binding
- **THEN** the selected agent integrations are installed
- **AND** the command exits with code 0
- **AND** no `<root>/specs`, `<root>/changes`, or binding file is created

#### Scenario: Dedicated project with a binding

- **WHEN** `openspec init` runs at the root of a dedicated project that has a valid binding
- **THEN** the selected agent integrations are installed
- **AND** the binding and the bound checkout are left unchanged
