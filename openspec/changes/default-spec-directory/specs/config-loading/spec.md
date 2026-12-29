# Spec Delta

## MODIFIED Requirements

### Requirement: Load project config from openspec/config.yaml

The system SHALL read and parse the project configuration file located at `<root>/config.yaml` where `<root>` is the selected `spec` or `openspec` directory.

#### Scenario: Valid config file exists
- **WHEN** `<root>/config.yaml` exists with valid YAML content
- **THEN** system parses the file and returns a ProjectConfig object

#### Scenario: Config file does not exist
- **WHEN** `<root>/config.yaml` does not exist
- **THEN** system returns null without error

#### Scenario: Config file has invalid YAML syntax
- **WHEN** `<root>/config.yaml` contains malformed YAML
- **THEN** system logs a warning message and returns null

#### Scenario: Config file has valid YAML but invalid schema
- **WHEN** `<root>/config.yaml` contains valid YAML that fails Zod schema validation
- **THEN** system logs a warning message with validation details and returns null

### Requirement: Support .yml file extension alias

The system SHALL accept both `.yaml` and `.yml` file extensions for the config file.

#### Scenario: Config file uses .yml extension
- **WHEN** `<root>/config.yml` exists and `<root>/config.yaml` does not exist
- **THEN** system reads from `<root>/config.yml`

#### Scenario: Both .yaml and .yml exist
- **WHEN** both `<root>/config.yaml` and `<root>/config.yml` exist
- **THEN** system prefers `<root>/config.yaml`
