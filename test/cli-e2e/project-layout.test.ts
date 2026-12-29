import { expect, it } from 'vitest';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runCLI } from '../helpers/run-cli.js';

it.each(['spec', 'openspec'])('keeps nested commands in %s', async name => {
  const base = fs.mkdtempSync(path.join(tmpdir(), 'layout-e2e-'));
  const root = path.join(base, 'app');
  const child = path.join(root, 'src');
  const dir = path.join(root, name);
  fs.mkdirSync(child, { recursive: true });
  async function cli(args: string[], cwd = child) {
    const result = await runCLI(args, {
      cwd,
      env: { HOME: base, USERPROFILE: base, XDG_CONFIG_HOME: path.join(base, 'config'),
        XDG_DATA_HOME: path.join(base, 'data'), OPENSPEC_NO_ANIMATION: '1' },
    });
    expect(result.exitCode, result.stdout + result.stderr).toBe(0);
    return result.stdout;
  }
  try {
    if (name === 'openspec') fs.mkdirSync(path.join(dir, 'changes'), { recursive: true });
    await cli(['init', '--tools', 'none'], root);
    await cli(['init', '--tools', 'none'], root);
    await cli(['new', 'change', 'add-invoices']);
    const change = path.join(dir, 'changes', 'add-invoices');
    const delta = path.join(change, 'specs', 'billing');
    fs.mkdirSync(delta, { recursive: true });
    fs.writeFileSync(path.join(change, 'proposal.md'),
      '## Why\nCustomers need to see a record of charges after each billing period.\n\n## What Changes\n- Add invoices.\n');
    fs.writeFileSync(path.join(delta, 'spec.md'), [
      '## ADDED Requirements', '### Requirement: Invoice generation',
      'The system SHALL generate an invoice for each billing period.',
      '#### Scenario: Period ends', '- **WHEN** the period ends', '- **THEN** an invoice is generated', '',
    ].join('\n'));
    expect(await cli(['list', '--json'])).toContain('add-invoices');
    expect(await cli(['show', 'add-invoices', '--json'])).toContain('billing');
    expect(await cli(['instructions', 'specs', '--change', 'add-invoices', '--json']))
      .toContain('<planningHome.root>/' + name + '/specs/');
    await cli(['validate', 'add-invoices']);
    await cli(['archive', 'add-invoices', '--yes']);
    expect(fs.readFileSync(path.join(dir, 'specs', 'billing', 'spec.md'), 'utf8')).toContain('Invoice generation');
    expect(await cli(['list', '--specs', '--json'])).toContain('billing');
    expect(fs.readdirSync(root).sort()).toEqual([name, 'src'].sort());
    expect(fs.readdirSync(child)).toEqual([]);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
}, 60000);

it('leaves an unrelated test suite alone during initialization and implicit creation', async () => {
  const cwd = fs.mkdtempSync(path.join(tmpdir(), 'other-project-'));
  try {
    const dir = path.join(cwd, 'spec');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'example.rb'), 'example');
    for (const args of [['init', '--tools', 'none'], ['new', 'change', 'add-invoices']]) {
      const result = await runCLI(args, { cwd, env: { HOME: cwd, USERPROFILE: cwd } });
      expect(result.exitCode).toBe(1);
      expect(result.stdout + result.stderr).toContain('occupied directory');
      expect(fs.readdirSync(dir)).toEqual(['example.rb']);
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}, 30000);
