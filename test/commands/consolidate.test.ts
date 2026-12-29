import { afterEach, beforeEach, expect, it } from 'vitest';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { consolidate } from '../../src/commands/consolidate.js';
import { projectDirName } from '../../src/core/project-dir.js';

let base: string, root: string, current: string, legacy: string;
beforeEach(() => {
  base = fs.mkdtempSync(join(tmpdir(), 'consolidate-'));
  root = join(base, 'project');
  current = join(root, 'spec');
  legacy = join(root, 'openspec');
  for (const dir of [current, legacy]) {
    fs.mkdirSync(join(dir, 'changes'), { recursive: true });
    fs.writeFileSync(join(dir, 'config.yaml'), 'schema: spec-driven\n');
  }
  fs.mkdirSync(join(legacy, 'changes', 'archive', 'old'), { recursive: true });
  fs.writeFileSync(join(legacy, 'changes', 'archive', 'old', '.openspec.yaml'), 'metadata');
  fs.writeFileSync(join(current, 'note'), 'current');
});
afterEach(() => fs.rmSync(base, { recursive: true, force: true }));

it('previews without changes and preserves both originals and archived metadata', () => {
  const preview = consolidate(root);
  expect(preview).toContain('Identical:');
  expect(preview).toContain('Add:');
  expect(fs.readdirSync(base)).toEqual(['project']);
  expect(() => projectDirName(root)).toThrow('Ambiguous');
  consolidate(root, true);
  expect(projectDirName(root)).toBe('spec');
  expect(fs.existsSync(legacy)).toBe(false);
  expect(fs.readFileSync(join(current, 'changes', 'archive', 'old', '.openspec.yaml'), 'utf8')).toBe('metadata');
  expect(fs.readFileSync(join(current, 'note'), 'utf8')).toBe('current');
  const backup = join(base, fs.readdirSync(base).find(name => name.startsWith('.openspec-backup-'))!);
  expect(fs.readdirSync(backup).sort()).toEqual(['original-openspec', 'original-spec']);
  expect(() => consolidate(root, true)).toThrow('requires both');
});

it.each(['note', 'Note', 'config.yml', 'changes.txt'])('blocks conflicting %s', file => {
  if (file === 'changes.txt') fs.mkdirSync(join(current, file));
  fs.writeFileSync(join(legacy, file), 'schema: different');
  for (const apply of [false, true]) expect(() => consolidate(root, apply)).toThrow('Conflict');
  expect(fs.readdirSync(base)).toEqual(['project']);
  expect(fs.readFileSync(join(legacy, file), 'utf8')).toBe('schema: different');
});

it.each(['.git', '.local', '.openspec-store'])('rejects external state in %s', name => {
  fs.mkdirSync(join(legacy, name));
  expect(() => consolidate(root, true)).toThrow(name);
});

it.each(['store: external', 'schema: ['])('rejects unsafe config %s', config => {
  fs.writeFileSync(join(legacy, 'config.yaml'), config);
  expect(() => consolidate(root, true)).toThrow('config.yaml');
});

it('refuses links', () => {
  fs.symlinkSync(current, join(legacy, 'link'), 'junction');
  expect(() => consolidate(root, true)).toThrow('link');
});

it.each([2, 3])('restores originals if move %i fails', failAt => {
  let count = 0;
  expect(() => consolidate(root, true, (from, to) => {
    if (++count === failAt) throw new Error('injected failure');
    fs.renameSync(from, to);
  })).toThrow('injected failure');
  expect(fs.readdirSync(root).sort()).toEqual(['openspec', 'spec']);
  expect(fs.readdirSync(base)).toEqual(['project']);
});

it('coalesces identical config aliases and preserves empty folders', () => {
  fs.renameSync(join(current, 'config.yaml'), join(current, 'config.yml'));
  fs.mkdirSync(join(legacy, 'empty'));
  consolidate(root, true);
  expect(fs.existsSync(join(current, 'config.yml'))).toBe(false);
  expect(fs.readFileSync(join(current, 'config.yaml'), 'utf8')).toBe('schema: spec-driven\n');
  expect(fs.readdirSync(join(current, 'empty'))).toEqual([]);
});

it('keeps the recovery location if rollback itself fails', () => {
  let count = 0;
  expect(() => consolidate(root, true, (from, to) => {
    if (++count >= 3) throw new Error('injected failure');
    fs.renameSync(from, to);
  })).toThrow('Restore originals');
  expect(() => projectDirName(root)).toThrow('interrupted');
  const backup = fs.readFileSync(join(root, '.openspec-consolidate.lock', 'backup'), 'utf8');
  expect(fs.readFileSync(join(backup, 'original-spec', 'note'), 'utf8')).toBe('current');
  expect(fs.existsSync(join(backup, 'original-openspec', 'changes'))).toBe(true);
});
