import { mkdirSync, realpathSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { projectDirName } from '../../src/core/project-dir.js';
import { findQualifyingRootSync } from '../../src/core/root-selection.js';

let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'layout-')); });
afterEach(() => rmSync(root, { recursive: true, force: true }));

it('defaults to spec and ignores unrelated test directories during discovery', () => {
  expect(projectDirName(root)).toBe('spec');
  mkdirSync(join(root, 'spec', 'tests'), { recursive: true });
  mkdirSync(join(root, 'openspec', 'changes'), { recursive: true });
  expect(projectDirName(root)).toBe('openspec');
});

it.each(['spec', 'openspec'])('finds the nearest %s project', (name) => {
  const child = resolve(root, 'child');
  mkdirSync(join(root, name === 'spec' ? 'openspec' : 'spec', 'changes'), { recursive: true });
  mkdirSync(join(child, name, 'specs'), { recursive: true });
  expect(findQualifyingRootSync(join(child, name))).toBe(realpathSync(child));
});

it('reports both paths and recovery when ambiguous', () => {
  for (const name of ['spec', 'openspec']) mkdirSync(join(root, name, 'changes'), { recursive: true });
  for (const hint of [join(root, 'spec'), join(root, 'openspec'), 'openspec consolidate']) {
    expect(() => projectDirName(root)).toThrow(hint);
  }
});
