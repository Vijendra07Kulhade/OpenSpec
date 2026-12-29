# Tasks

## 1. Resolve project directories

- [x] 1.1 Test fresh, legacy, nested, unrelated and ambiguous directories using native path joins.
- [x] 1.2 Centralize qualification and nearest-project discovery. Verify ambiguity reports both paths and suggests consolidation before writes.
- [x] 1.3 Update initialization and directory anchors. Verify repeated init preserves existing files and respects store pointers.

## 2. Use the selected layout

- [x] 2.1 Route config aliases, schemas, store setup and checkout bindings through the selected directory. Test both layouts and unchanged global paths.
- [x] 2.2 Update command and artifact paths. Exercise create, list, show, validate, sync and archive from nested directories in both layouts.
- [x] 2.3 Update generated agent guidance, diagnostics and completion paths. Check generated output for both layouts.

## 3. Consolidate local projects

- [x] 3.1 Register the preview command with an optional project path. Test read-only output for unique, identical and conflicting files.
- [x] 3.2 Block unsafe paths, external state and config conflicts. Verify refusal leaves both trees unchanged.
- [x] 3.3 Implement --apply with snapshot rechecks, staging, verified backups and recovery. Inject move failures and test rollback.
- [x] 3.4 Verify merged metadata, archived history, subsequent discovery and safe repeat execution end to end.

## 4. Release verification

- [x] 4.1 Document the default layout, legacy support, preview, conflict resolution, backup restoration and older client compatibility.
- [x] 4.2 Run the build and test suite on macOS and Linux. Verify Windows CI covers separators, case collisions and recovery.
