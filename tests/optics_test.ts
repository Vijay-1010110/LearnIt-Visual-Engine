import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SceneParser } from '../packages/runtime/src/parser/SceneParser';

describe('optics_lens reproduction', () => {
  it('parses optics_lens.json without throwing', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/optics_lens.json'), 'utf-8');
    const json = JSON.parse(raw);
    console.log('JSON parsed successfully, keys:', Object.keys(json));
    const res = SceneParser.parse(json);
    console.log('Scene parsed, entities:', res.entityMap.size);
  });
});
