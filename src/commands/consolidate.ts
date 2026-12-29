import * as fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { ProjectConfigSchema } from '../core/project-config.js';
import { CONSOLIDATION_LOCK, LEGACY_DIR_NAME, OPENSPEC_DIR_NAME, qualifies } from '../core/project-dir.js';

type Entry = { source: string; hash: string | null; mode: number };
type Tree = Map<string, Entry>;
const names = [OPENSPEC_DIR_NAME, LEGACY_DIR_NAME];

function snapshot(dir: string): Tree {
  const entries: Tree = new Map();
  function visit(relative: string) {
    const source = path.join(dir, relative);
    const stat = fs.lstatSync(source);
    if (stat.isSymbolicLink() || (!stat.isDirectory() && !stat.isFile()) ||
        ['.git', '.local', '.openspec-store'].includes(path.basename(source).toLowerCase())) {
      throw new Error(`Unsupported entry: ${source}`);
    }
    let hash = null;
    if (stat.isFile()) {
      const data = fs.readFileSync(source);
      hash = createHash('sha256').update(data).digest('hex');
      if (relative === 'config.yaml' || relative === 'config.yml') {
        try {
          const config = parse(data.toString('utf8'));
          if (!config || typeof config !== 'object' || 'store' in config ||
              !ProjectConfigSchema.partial().safeParse(config).success) {
            throw new Error('invalid config or store pointer');
          }
        } catch (error) {
          throw new Error(`Cannot consolidate ${source}: ${error}`);
        }
      }
    }
    if (relative) entries.set(relative, { source, hash, mode: stat.mode & 0o777 });
    if (stat.isDirectory()) {
      for (const child of fs.readdirSync(source).sort()) visit(path.join(relative, child));
    }
  }
  visit('');
  return entries;
}

function planMerge(root: string) {
  const dirs = names.map(name => path.join(root, name));
  for (const dir of dirs) {
    if (fs.lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`Unsupported entry: ${dir}`);
    }
    if (!qualifies(dir)) throw new Error('Consolidation requires both spec/ and openspec/ projects.');
  }
  const trees = dirs.map(snapshot);
  const merged: Tree = new Map();
  const keys = new Map<string, string>();
  const report: string[] = [];
  const conflicts: string[] = [];
  const preferYaml = trees.some(tree => tree.has('config.yaml'));
  trees.forEach((tree, index) => {
    for (const [relative, entry] of tree) {
      const target = preferYaml && relative === 'config.yml' ? 'config.yaml' : relative;
      const key = target.normalize('NFC').toLowerCase();
      const previous = keys.get(key);
      if (previous) {
        const other = merged.get(previous)!;
        if (previous !== target || other.hash !== entry.hash) {
          conflicts.push(`Conflict: ${other.source} and ${entry.source}`);
        } else if (entry.hash !== null) {
          report.push(`Identical: ${entry.source} -> ${target}`);
          if (relative === target) merged.set(target, entry);
        }
      } else {
        keys.set(key, target);
        merged.set(target, entry);
        if (index || target !== relative) report.push(`Add: ${entry.source} -> ${target}`);
      }
    }
  });
  return { dirs, trees, merged, report, conflicts };
}

function verify(tree: Tree, dir: string) {
  const actual = snapshot(dir);
  if (tree.size !== actual.size || [...tree].some(([key, entry]) =>
    actual.get(key)?.hash !== entry.hash || actual.get(key)?.mode !== entry.mode)) {
    throw new Error(`Contents changed during consolidation: ${dir}`);
  }
}

export function consolidate(target: string, apply = false, move = fs.renameSync): string {
  const root = fs.realpathSync(target);
  const { dirs, trees, merged, report, conflicts } = planMerge(root);
  report.push('Back up both originals in a private .openspec-backup-* folder beside the project.');
  if (conflicts.length) throw new Error([...report, ...conflicts].join('\n'));
  if (!apply) return [...report, `Apply with openspec consolidate "${root}" --apply`].join('\n');

  const lock = path.join(root, CONSOLIDATION_LOCK);
  fs.mkdirSync(lock);
  const moved: string[] = [];
  let backup: string | undefined;
  let recover = false;
  try {
    backup = fs.mkdtempSync(path.join(path.dirname(root), '.openspec-backup-'));
    const stage = path.join(backup, 'merged');
    fs.mkdirSync(stage, { mode: fs.statSync(dirs[0]).mode & 0o777 });
    for (const [relative, entry] of merged) {
      const dest = path.join(stage, relative);
      if (entry.hash === null) fs.mkdirSync(dest);
      else fs.copyFileSync(entry.source, dest, fs.constants.COPYFILE_EXCL);
    }
    // Set read-only directory permissions only after writing their children.
    for (const [relative, entry] of [...merged].reverse()) {
      fs.chmodSync(path.join(stage, relative), entry.mode);
    }
    verify(merged, stage);
    dirs.forEach((dir, index) => verify(trees[index], dir));
    fs.writeFileSync(path.join(lock, 'backup'), backup);
    for (const [index, dir] of dirs.entries()) {
      const saved = path.join(backup, 'original-' + names[index]);
      move(dir, saved);
      moved.push(saved);
      verify(trees[index], saved);
    }
    move(stage, dirs[0]);
    return [...report, `Consolidated into ${dirs[0]}. Backup: ${backup}`].join('\n');
  } catch (error) {
    for (let i = moved.length - 1; i >= 0; i--) {
      try {
        if (fs.lstatSync(dirs[i], { throwIfNoEntry: false })) throw new Error('Path occupied');
        move(moved[i], dirs[i]);
      } catch {
        recover = true;
      }
    }
    if (recover) throw new Error(`${error}. Restore originals from ${backup} to ${root} before removing ${lock}.`);
    if (backup) fs.rmSync(backup, { recursive: true, force: true });
    throw error;
  } finally {
    if (!recover) fs.rmSync(lock, { recursive: true, force: true });
  }
}
