# Spec Delta

## MODIFIED Requirements

### Requirement: Declare the store checkout mode

Here `<root>` denotes the selected project directory (`spec` or `openspec`). The system SHALL accept `store:` in `<root>/config.yaml` (or `config.yml`) as a store id, or as a map with a required `id` and an optional `checkout` of `shared` or `dedicated`. A plain id and `checkout: shared` SHALL use the registered checkout exactly as before the map form existed. `checkout: dedicated` SHALL require a checkout binding for the current project directory.

#### Scenario: Plain id

- **WHEN** config declares `store: team-specs`
- **THEN** commands resolve to the registered checkout of `team-specs`
- **AND** no binding is read or required

#### Scenario: Map with shared checkout

- **WHEN** config declares `store: { id: team-specs, checkout: shared }` or a map with only `id`
- **THEN** commands resolve to the registered checkout of `team-specs`

#### Scenario: Map with dedicated checkout

- **WHEN** config declares `store: { id: team-specs, checkout: dedicated }`
- **THEN** commands resolve through the checkout binding of the current project directory

#### Scenario: Config file named config.yml

- **WHEN** the map form is declared in `<root>/config.yml`
- **THEN** it behaves the same as in `<root>/config.yaml`

### Requirement: Record the checkout binding inside the project

The system SHALL record a binding as the store id, the bound checkout path, and the project directory it was made for. The binding SHALL live in `<root>/.local/` inside the project, and that folder SHALL ignore its own contents in Git so nothing in it is committed and no `.gitignore` edit is needed. Only `openspec store bind` and `openspec store unbind` SHALL write or remove it.

#### Scenario: Binding location

- **WHEN** a checkout is bound for a project
- **THEN** the binding file is `<root>/.local/store-checkout.yaml` under the project root
- **AND** `<root>/.local/.gitignore` ignores everything in that folder
- **AND** `git status` in the project reports no new files

#### Scenario: Paths are stored in canonical form

- **WHEN** a binding is written on any platform, including Windows
- **THEN** the checkout path and project path are absolute, with symlinks resolved, using the platform's path separators

### Requirement: Bind a checkout to the project directory

`openspec store bind <path>` SHALL bind a healthy checkout of the declared store to the project that declares it. The checkout's store metadata SHALL carry the declared store id. A relative path SHALL resolve from the directory the command runs in. The command SHALL work whether or not the store is registered on the machine.

#### Scenario: Bind a valid checkout

- **WHEN** `openspec store bind <path>` names a healthy checkout of the declared store
- **THEN** the binding is written and the command reports the store, project, checkout path, and binding file

#### Scenario: Bind from a subfolder

- **WHEN** the command runs in a subfolder of the project
- **THEN** the binding is written under the project root that declares the store
- **AND** nothing is created in the subfolder

#### Scenario: Relative path

- **WHEN** the command runs in a subfolder with a relative `<path>`
- **THEN** the path resolves from that subfolder and the binding stores the absolute path

#### Scenario: Store not registered

- **WHEN** the declared store is not registered on the machine
- **THEN** the bind succeeds

#### Scenario: Checkout inside the project

- **WHEN** the checkout is at `<root>/.local/<store-id>` inside the project
- **THEN** the bind succeeds and `git status` in the project stays clean

#### Scenario: Two projects bind one checkout

- **WHEN** two project directories bind the same checkout
- **THEN** both binds succeed

### Requirement: Refuse a bind that is not safe

`openspec store bind` SHALL refuse the globally registered checkout of the store, with no override. It SHALL refuse a path that does not exist, is not a healthy OpenSpec root, has no store metadata, or belongs to another store. It SHALL refuse a project that does not declare a dedicated store checkout. A refused bind SHALL leave no binding behind.

#### Scenario: Registered checkout

- **WHEN** `<path>` is the registered checkout of the declared store
- **THEN** the command fails with `store_bind_registered_checkout`
- **AND** no binding file exists afterward

#### Scenario: Checkout of another store

- **WHEN** `<path>` is a checkout whose metadata names a different store
- **THEN** the command fails with `store_bind_not_a_checkout`

#### Scenario: Missing path

- **WHEN** `<path>` does not exist
- **THEN** the command fails with `store_bind_not_a_checkout`

#### Scenario: Project uses the shared checkout

- **WHEN** the project declares `store: team-specs`
- **THEN** the command fails with `store_bind_not_dedicated`

#### Scenario: Nested Git checkout

- **WHEN** the command runs in a nested Git checkout that has no `<root>/` of its own
- **THEN** the command fails with `store_checkout_project_mismatch`
- **AND** the enclosing project's binding is unchanged

### Requirement: Fail when a dedicated project has no binding

A command in a dedicated project with no binding SHALL fail with `store_checkout_unbound` and SHALL NOT use the registered checkout. The error SHALL carry a `fix` that tells an agent to create a separate checkout, suggests `<root>/.local/<store-id>` inside the project as the default location, and names `openspec store bind`. The `fix` SHALL contain no Git commands, branch names, or required locations.

#### Scenario: No binding

- **WHEN** any root-resolving command runs with `--json` in an unbound dedicated project
- **THEN** it exits non-zero with `"root": null` and a status entry with code `store_checkout_unbound`
- **AND** nothing is written to the registered checkout

#### Scenario: Store registered

- **WHEN** the store is registered on the machine
- **THEN** the `fix` names the registered checkout, and its remote when it has one, as something to base the new checkout on

#### Scenario: Store not registered

- **WHEN** the store is not registered on the machine
- **THEN** the `fix` does not mention a registered checkout

### Requirement: Keep a binding inside its Git checkout

In a dedicated project, a command that runs in a nested Git checkout with no `<root>/` of its own SHALL fail with `store_checkout_project_mismatch`. This SHALL apply to nested worktrees, nested clones, and submodules. Projects that use the shared checkout SHALL be unaffected.

#### Scenario: Nested worktree without openspec

- **WHEN** a command runs in a worktree created inside a bound dedicated project, on a branch with no `<root>/` folder
- **THEN** it fails with `store_checkout_project_mismatch`

#### Scenario: Plain subfolder

- **WHEN** a command runs in an ordinary subfolder of a bound dedicated project
- **THEN** it resolves to the bound checkout

#### Scenario: Project in a monorepo subfolder

- **WHEN** the project that declares the store is a subfolder of a larger Git repository
- **THEN** commands in that project resolve through its own binding

#### Scenario: Shared project

- **WHEN** a command runs in a nested Git checkout inside a project that declares `store: team-specs`
- **THEN** it resolves to the registered checkout as before
