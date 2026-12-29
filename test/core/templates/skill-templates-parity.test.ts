import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  type SkillTemplate,
  getApplyChangeSkillTemplate,
  getArchiveChangeSkillTemplate,
  getBulkArchiveChangeSkillTemplate,
  getContinueChangeSkillTemplate,
  getExploreSkillTemplate,
  getLldSkillTemplate,
  getFeedbackSkillTemplate,
  getFfChangeSkillTemplate,
  getNewChangeSkillTemplate,
  getOnboardSkillTemplate,
  getOpsxApplyCommandTemplate,
  getOpsxArchiveCommandTemplate,
  getOpsxBulkArchiveCommandTemplate,
  getOpsxContinueCommandTemplate,
  getOpsxExploreCommandTemplate,
  getOpsxFfCommandTemplate,
  getOpsxNewCommandTemplate,
  getOpsxOnboardCommandTemplate,
  getOpsxSyncCommandTemplate,
  getOpsxProposeCommandTemplate,
  getOpsxProposeSkillTemplate,
  getOpsxUpdateCommandTemplate,
  getRouterSkillTemplate,
  getOpsxVerifyCommandTemplate,
  getSyncSpecsSkillTemplate,
  getUpdateChangeSkillTemplate,
  getVerifyChangeSkillTemplate,
} from '../../../src/core/templates/skill-templates.js';
import {
  generateSkillContent,
  generateSkillFiles,
  getSkillTemplates,
} from '../../../src/core/shared/skill-generation.js';
import { STORE_SELECTION_GUIDANCE } from '../../../src/core/templates/workflows/store-selection.js';
import { EXPLORE_STORE_SELECTION } from '../../../src/core/templates/workflows/explore.js';
import { parseSchema } from '../../../src/core/artifact-graph/schema.js';

/**
 * The title `spec-driven` gives each artifact, read from the packaged templates
 * so guidance and template cannot drift apart.
 */
function specDrivenTitles(): Record<string, string> {
  const schemaDir = path.join(__dirname, '..', '..', '..', 'schemas', 'spec-driven');
  const schema = parseSchema(fs.readFileSync(path.join(schemaDir, 'schema.yaml'), 'utf-8'));

  return Object.fromEntries(
    schema.artifacts.map((artifact) => [
      artifact.id,
      fs
        .readFileSync(path.join(schemaDir, 'templates', artifact.template), 'utf-8')
        .replace(/\r\n?/g, '\n')
        .split('\n')[0],
    ])
  );
}

const EXPECTED_FUNCTION_HASHES: Record<string, string> = {
  getExploreSkillTemplate: '52406f65aeae553c3d55bc0121532e8e6482ea0c475fde67ac199282028ecb2b',
  getLldSkillTemplate: 'fe6844919551059829f50553780237b7d54bf647467ccad5b8fb8e2b7fcdcd62',
  getNewChangeSkillTemplate: '47210ee6a33d149757bbb7ae4d7cc31a8a0d35b3b442a362632370844b8c736d',
  getContinueChangeSkillTemplate: '4bedcd2175c68b1edbd862287a9ede8920468e870b6f0ef2c9acf4e2818c0e26',
  getApplyChangeSkillTemplate: 'ceba3d11a65699e2f14032d34aedbdd2c987d53847988d1a3faacdff07b2e687',
  getFfChangeSkillTemplate: '9c73fbfddeffb37b41081d95a4b0a04c727875ab25673b241785ef52dc9e2a90',
  getSyncSpecsSkillTemplate: 'd069cbdb466c50480cfa5971ed619ba7ccc6d49dc8fce18bc7a238d13608e992',
  getOnboardSkillTemplate: 'cba79cb2aa6ebc369c11de139ee549b7a8ee7d299fab7cab10f309e634ac9d95',
  getOpsxExploreCommandTemplate: '473b8cbf881e6d40ec5ae3f9038a009baa7547453f0a85c2aed7f0c623627683',
  getOpsxNewCommandTemplate: 'd529a0c96e4760ab08a09f56e6d13a51352ba8cb7e6af8f5675341743d3c9771',
  getOpsxContinueCommandTemplate: '43ed5449f03f2c7a91158310ca79ada9f1746ef3a749684381c4baf9115fd34e',
  getOpsxApplyCommandTemplate: '2f4fb2437253d4a4efc83378017a101bd886240706535e800137ee241efffbd9',
  getOpsxFfCommandTemplate: 'cba212c428e240e15b249bad5c98ebc050c8afe8cbf0cbcebf9f26afe7afa259',
  getArchiveChangeSkillTemplate: '32802303f32e48fec8572df7ce647e9316c73e96e61a84bc017f43a6799ecb53',
  getBulkArchiveChangeSkillTemplate: 'e7700744b2a91b9eb126ba4c53598d7f517dd296d05d9918db04fb99a8355911',
  getOpsxSyncCommandTemplate: 'ca36f6544282ade8647bf5edef10e8a21683ffc85c1d161a923372075d04891f',
  getVerifyChangeSkillTemplate: '87c8a15da814f528259d63cb5811ab051b1f0ff57c5cdc17f9d79a61b8547e38',
  getOpsxArchiveCommandTemplate: 'e40875ac2b69d6c0ecac3acc72ea77245d127b54fa11dc0b390467233d9b653e',
  getOpsxOnboardCommandTemplate: 'f6e49d8a8407116de7c35d951de0cd0a6150389770843649c898d36270ab89e9',
  getOpsxBulkArchiveCommandTemplate: 'c20dec26f63eb38d8665c36a24939faef1d5ac125da3761dea3f8d3acb7c053e',
  getOpsxVerifyCommandTemplate: '5ec4a34467fa03b798268e9913cbaca0025f0994a3f79f92bbfe5aad8d94c6c5',
  getOpsxProposeSkillTemplate: '406dcccfce4ed5b1e550f313ae1222a61c8127b1e0e15d97442f201dba7aac66',
  getOpsxProposeCommandTemplate: 'e48970878b2cc54d3b2b3e9646cf336aab25c1ed271e703e2ca7c9e8b1a7d1d7',
  getFeedbackSkillTemplate: 'dabeb5e825b9349abc8156c3e7b8608f27987912a6d9bf47ef29addde6138133',
  getUpdateChangeSkillTemplate: '33cb3d2fe1ee2a2a95d8c0ed18071e68896b9d2f01f160ab692a548a69606adb',
  getOpsxUpdateCommandTemplate: '5bcc300010fd9ecc627c08fce01e990cea75fa2693ab5b76847663caa6b608d3',
};

const EXPECTED_GENERATED_SKILL_CONTENT_HASHES: Record<string, string> = {
  'openspec-explore': '43c178caa670bd83738c47462cd0ec35bdc01fb12bd77df5218d909f0b639b09',
  'openspec-lld': '621695e23cf887acc194ae5ea2cf5ef3d85cbc5a72057b6927f86474b223c9a8',
  'openspec-new-change': '08964325ac552ed2eb4670c13f776612629f046e8d1c06712eadc01f1ed0fcb2',
  'openspec-continue-change': 'bbe0add8065c1dd0da32939bb67d03661ee404dce0b0d0e3a35433ecd6fee6ad',
  'openspec-apply-change': '7e19eec2a42c7f8c8b56ceb19a9160ee356dcd0a3e509d9904f69e8c34f3ff8e',
  'openspec-ff-change': '579c82d57645ba9af85444bab581acfcd36edbc880c47ecabccbc0f48e802c11',
  'openspec-sync-specs': 'b29c0f51e4f3ad4b98f56ec514db2056f8b96f21b5ee108ff81ba231a0f60cb6',
  'openspec-archive-change': '0760541e51aceebb1d4aa0dd767adb690f6496958c1af271e5c9ff2ab661415f',
  'openspec-bulk-archive-change': '5cfad840afae941e075fae4104db42e43a048e39eaece9f9142d014b09b11e69',
  'openspec-verify-change': '122411cec21e5a72fd1ec73f0dd04c69eedc1dd23949ec25a662a25d80ddd36e',
  'openspec-onboard': 'fe0ed0b271a5bb72b9354273e6f1c5a512b0e364b3d8cfd18bac622346853193',
  'openspec-propose': '64c3fc25ab65d08a4cfe5ed4b3812bd2a4fd0102742888c080b86a06b635e16b',
  'openspec-update-change': 'e7e6539fdda71302102ed4b944a94454b2634c580900b67794c61f776323536d',
  'openspec': '35565da3baac6cca37fb230df085769285eca43832566e8d18e7f7c5bb7127c7',
};

// Intentionally excludes getFeedbackSkillTemplate: this list only models templates
// deployed via generateSkillContent, while feedback is covered in function payload parity.
const GENERATED_SKILL_FACTORIES: Array<[string, () => SkillTemplate]> = [
  ['openspec-explore', getExploreSkillTemplate],
  ['openspec-lld', getLldSkillTemplate],
  ['openspec-new-change', getNewChangeSkillTemplate],
  ['openspec-continue-change', getContinueChangeSkillTemplate],
  ['openspec-apply-change', getApplyChangeSkillTemplate],
  ['openspec-ff-change', getFfChangeSkillTemplate],
  ['openspec-sync-specs', getSyncSpecsSkillTemplate],
  ['openspec-archive-change', getArchiveChangeSkillTemplate],
  ['openspec-bulk-archive-change', getBulkArchiveChangeSkillTemplate],
  ['openspec-verify-change', getVerifyChangeSkillTemplate],
  ['openspec-onboard', getOnboardSkillTemplate],
  ['openspec-propose', getOpsxProposeSkillTemplate],
  ['openspec-update-change', getUpdateChangeSkillTemplate],
  ['openspec', getRouterSkillTemplate],
];

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`);

    return `{${entries.join(',')}}`;
  }

  return JSON.stringify(value);
}

function hash(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

describe('skill templates split parity', () => {
  it('preserves all template function payloads exactly', () => {
    const functionFactories: Record<string, () => unknown> = {
      getExploreSkillTemplate,
      getLldSkillTemplate,
      getNewChangeSkillTemplate,
      getContinueChangeSkillTemplate,
      getApplyChangeSkillTemplate,
      getFfChangeSkillTemplate,
      getSyncSpecsSkillTemplate,
      getOnboardSkillTemplate,
      getOpsxExploreCommandTemplate,
      getOpsxNewCommandTemplate,
      getOpsxContinueCommandTemplate,
      getOpsxApplyCommandTemplate,
      getOpsxFfCommandTemplate,
      getArchiveChangeSkillTemplate,
      getBulkArchiveChangeSkillTemplate,
      getOpsxSyncCommandTemplate,
      getVerifyChangeSkillTemplate,
      getOpsxArchiveCommandTemplate,
      getOpsxOnboardCommandTemplate,
      getOpsxBulkArchiveCommandTemplate,
      getOpsxVerifyCommandTemplate,
      getOpsxProposeSkillTemplate,
      getOpsxProposeCommandTemplate,
      getFeedbackSkillTemplate,
      getUpdateChangeSkillTemplate,
      getOpsxUpdateCommandTemplate,
    };

    const actualHashes = Object.fromEntries(
      Object.entries(functionFactories).map(([name, fn]) => [name, hash(stableStringify(fn()))])
    );

    expect(actualHashes).toEqual(EXPECTED_FUNCTION_HASHES);
  });

  it('preserves generated skill file content exactly', () => {
    const actualHashes = Object.fromEntries(
      GENERATED_SKILL_FACTORIES.map(([dirName, createTemplate]) => [
        dirName,
        // SKILL.md records a digest of the skill's references, so this covers them too.
        hash(generateSkillFiles(createTemplate(), 'PARITY-BASELINE').get('SKILL.md')!),
      ])
    );

    expect(actualHashes).toEqual(EXPECTED_GENERATED_SKILL_CONTENT_HASHES);
  });

  // The assertion above only compares the skills this file already lists, so a
  // workflow added to getSkillTemplates() but never pinned here would ship with
  // no golden hash and nothing would fail. Pin the registry itself.
  it('pins every skill the production registry deploys', () => {
    const pinned = GENERATED_SKILL_FACTORIES.map(([dirName]) => dirName).sort();
    const deployed = getSkillTemplates().map(({ dirName }) => dirName).sort();

    expect(pinned, 'add the new skill to GENERATED_SKILL_FACTORIES and EXPECTED_GENERATED_SKILL_CONTENT_HASHES').toEqual(deployed);
  });

  // Iterating the production registries (not a local list) means a newly
  // added workflow is covered automatically; the full-constant containment
  // check fails if any template's interpolation drifts.
  it('teaches store selection in every deployed skill template', () => {
    // The router only reads, and names `--store` on the commands it runs.
    // Explore states its own shorter store rule, and the propose skill uses the same one.
    for (const { template, dirName, workflowId } of getSkillTemplates().filter(({ workflowId }) => workflowId !== 'router')) {
      const content = generateSkillContent(template, 'PARITY-BASELINE');
      expect(content, dirName).toContain(
        workflowId === 'explore' || workflowId === 'propose' ? EXPLORE_STORE_SELECTION : STORE_SELECTION_GUIDANCE
      );
    }
  });

  // Auto-approve the OpenSpec CLI: every generated skill carries
  // `allowed-tools: Bash(openspec:*)` so agents that honor it stop prompting
  // on each `openspec` call. Iterating the registry covers new skills too.
  it('pre-approves the openspec CLI via allowed-tools in every deployed skill', () => {
    for (const { template, dirName } of getSkillTemplates()) {
      const content = generateSkillContent(template, 'PARITY-BASELINE');
      expect(content, dirName).toContain('allowed-tools: Bash(openspec:*)');
    }
  });

  // Guidance that tells an agent to run `openspec archive` has to pass
  // --yes: the agent cannot answer the confirmation prompts from a tool
  // call, so the bare command aborts (#1479). A golden hash proves the
  // generated file matches its source, never that the source is right, so
  // pin the flag itself.
  it('passes --yes wherever it tells an agent to run openspec archive (#1479)', () => {
    // Sweep the whole corpus, not just the one template that has such an
    // invocation today: the point is to catch the next one.
    const corpus: Array<[string, string]> = getSkillTemplates().map(
      ({ dirName, template }) => [dirName, template.instructions] as [string, string]
    );

    // Only runnable invocations count: prose that merely names the command
    // ("same rule as `openspec archive`") has nothing to confirm, and it is
    // always mid-sentence, so requiring the command to open the line
    // separates the two. Everything a runnable line may legitimately carry in
    // front of the command is allowed, because each of these hid an
    // invocation from an earlier, stricter version of this check: indentation,
    // a list marker, a shell prompt, and a global flag between `openspec` and
    // `archive`. Tokenised rather than pattern-matched - the regex this
    // replaces needed nested quantifiers to accept the flags, which is a ReDoS
    // shape even in a test.
    function archiveInvocations(text: string): string[] {
      return text.split('\n').filter((line) => {
        const bare = line
          .trimStart()
          .replace(/^(?:[-*+]|\d+\.)[ \t]+/, '')
          .replace(/^\$[ \t]+/, '');
        const tokens = bare.split(/\s+/).filter(Boolean);
        if (tokens[0] !== 'openspec') return false;
        const archiveAt = tokens.indexOf('archive');
        if (archiveAt < 1) return false;
        // Anything between `openspec` and `archive` has to be a global flag or
        // one's value, or this is a different subcommand that merely mentions
        // the word (`openspec list archive`).
        return tokens
          .slice(1, archiveAt)
          .every((token, i, before) => token.startsWith('-') || !!before[i - 1]?.startsWith('-'));
      });
    }

    let total = 0;
    for (const [id, text] of corpus) {
      const invocations = archiveInvocations(text);
      total += invocations.length;
      for (const invocation of invocations) {
        expect(invocation.trim(), id).toContain('--yes');
      }
    }

    // No template runs `openspec archive`: skills archive through the archive
    // workflow. Check the sweep on a sample so it can't pass vacuously.
    expect(total).toBe(0);
    expect(archiveInvocations('  - $ openspec --no-color archive "x"')).toHaveLength(1);
  });
});

describe('workflow guidance matches the packaged templates (#1138)', () => {
  // Onboard drafts each artifact in the conversation and then saves what it
  // drafted, so a preview missing the template's title writes an untitled file
  // no matter what the template says.
  it('shows every artifact title in the onboarding walkthrough', () => {
    const titles = specDrivenTitles();
    const text = getOnboardSkillTemplate().instructions;

    for (const artifactId of ['proposal', 'specs', 'design', 'tasks']) {
      expect(text, artifactId).toContain(`\n${titles[artifactId]}\n`);
    }
  });
});
