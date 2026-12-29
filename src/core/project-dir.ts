import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { STORE_METADATA_DIR_NAME, STORE_METADATA_FILE_NAME } from './store/metadata-names.js';

export const OPENSPEC_DIR_NAME = 'spec';
export const LEGACY_DIR_NAME = 'openspec';
export const CONSOLIDATION_LOCK = '.openspec-consolidate.lock';

export function hasPlanningDirectories(dir: string): boolean {
  return ['changes', 'specs'].some(name => {
    const child = path.join(dir, name);
    return statSync(child, { throwIfNoEntry: false })?.isDirectory() &&
      !existsSync(path.join(child, STORE_METADATA_DIR_NAME, STORE_METADATA_FILE_NAME));
  });
}

export function qualifies(dir: string): boolean {
  return !!statSync(dir, { throwIfNoEntry: false })?.isDirectory() &&
    (['config.yaml', 'config.yml'].some(name =>
      statSync(path.join(dir, name), { throwIfNoEntry: false })?.isFile()
    ) || hasPlanningDirectories(dir));
}

export function existingProjectDir(root: string): string | undefined {
  const lock = path.join(root, CONSOLIDATION_LOCK);
  if (existsSync(lock)) throw new Error(`Consolidation in progress or interrupted. Check ${lock} for recovery details.`);
  const current = path.join(root, OPENSPEC_DIR_NAME);
  const legacy = path.join(root, LEGACY_DIR_NAME);
  if (qualifies(current)) {
    if (qualifies(legacy)) {
      throw new Error(`Ambiguous OpenSpec project: ${current} and ${legacy}. Preview with openspec consolidate "${root}".`);
    }
    return OPENSPEC_DIR_NAME;
  }
  if (qualifies(legacy)) return LEGACY_DIR_NAME;
  return undefined;
}

export function projectDirForUpdate(root: string): string | undefined {
  // Explicit operations can repair an incomplete legacy layout. Never
  // use this fallback to select an ancestor during discovery.
  return existingProjectDir(root) ??
    (existsSync(path.join(root, LEGACY_DIR_NAME)) ? LEGACY_DIR_NAME : undefined);
}

export function projectDirName(root: string): string {
  return projectDirForUpdate(root) ?? OPENSPEC_DIR_NAME;
}

export function initDirName(root: string): string {
  const existing = projectDirForUpdate(root);
  if (existing) return existing;
  const target = path.join(root, OPENSPEC_DIR_NAME);
  if (existsSync(target) && readdirSync(target).length) {
    throw new Error(`Cannot initialize OpenSpec in occupied directory ${target}.`);
  }
  return OPENSPEC_DIR_NAME;
}
