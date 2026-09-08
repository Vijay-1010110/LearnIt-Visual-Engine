import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SceneParser } from '../packages/runtime/src/parser/SceneParser';

describe('dummy LMS scenes validation', () => {
  it('parses optics_lens.json without throwing', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/optics_lens.json'), 'utf-8');
    const json = JSON.parse(raw);
    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('parses area_under_surface.json without throwing', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/area_under_surface.json'), 'utf-8');
    const json = JSON.parse(raw);
    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('parses spring_oscillator.json without throwing', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/spring_oscillator.json'), 'utf-8');
    const json = JSON.parse(raw);
    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('validates sample_course.json format', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/sample_course.json'), 'utf-8');
    const json = JSON.parse(raw);
    expect(json.id).toBeDefined();
    expect(json.steps.length).toBeGreaterThan(0);
  });
});

