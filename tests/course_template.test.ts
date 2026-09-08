import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SceneParser } from '../packages/runtime/src/parser/SceneParser';

describe('Course & Scene Template Validation Suite', () => {
  it('parses templates/scene_template.json cleanly', () => {
    const raw = readFileSync(resolve(__dirname, '../templates/scene_template.json'), 'utf-8');
    const json = JSON.parse(raw);
    expect(json.dimensions.width).toBe(800);
    expect(json.dimensions.height).toBe(320);
    expect(json.backgroundColor).toBe('transparent');

    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('parses scenes/momentum_collision.json cleanly', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/momentum_collision.json'), 'utf-8');
    const json = JSON.parse(raw);
    expect(json.dimensions.width).toBe(800);
    expect(json.dimensions.height).toBe(320);
    expect(json.backgroundColor).toBe('transparent');

    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('parses scenes/asset_showcase.json cleanly', () => {
    const raw = readFileSync(resolve(__dirname, '../scenes/asset_showcase.json'), 'utf-8');
    const json = JSON.parse(raw);
    expect(json.dimensions.width).toBe(800);
    expect(json.dimensions.height).toBe(340);
    expect(json.backgroundColor).toBe('transparent');

    const res = SceneParser.parse(json);
    expect(res.entityMap.size).toBeGreaterThan(0);
  });

  it('enforces the Viewer\'s Eye Rule for typography on templates', () => {
    const files = [
      '../templates/scene_template.json',
      '../scenes/momentum_collision.json',
      '../scenes/optics_lens.json',
      '../scenes/asset_showcase.json',
      '../scenes/water_waves.json',
      '../scenes/water_waves_frozen.json'
    ];

    for (const relPath of files) {
      const raw = readFileSync(resolve(__dirname, relPath), 'utf-8');
      const json = JSON.parse(raw);

      for (const entity of json.entities) {
        if (entity.primitives) {
          for (const prim of entity.primitives) {
            if (prim.type === 'text') {
              // Must be calibrated between 16px and 22px
              expect(prim.fontSize).toBeGreaterThanOrEqual(16);
              expect(prim.fontSize).toBeLessThanOrEqual(22);
              // Must be bold
              expect(prim.fontWeight).toBeDefined();
              // Entity must have dedicated transform position
              expect(entity.transform?.position).toBeDefined();
            }
          }
        }
      }
    }
  });

  it('validates templates/course_template.json structure & pedagogical flow', () => {
    const raw = readFileSync(resolve(__dirname, '../templates/course_template.json'), 'utf-8');
    const json = JSON.parse(raw);
    const course = json.course;

    expect(course.id).toBeDefined();
    expect(course.title).toBeDefined();
    expect(course.chapters.length).toBeGreaterThan(0);

    for (const chapter of course.chapters) {
      expect(chapter.lessons.length).toBeGreaterThan(0);
      for (const lesson of chapter.lessons) {
        expect(lesson.steps.length).toBeGreaterThanOrEqual(2);
        // First step must be explore
        expect(lesson.steps[0].stepType).toBe('explore');
        // Second step must be predict
        expect(lesson.steps[1].stepType).toBe('predict');
        expect(lesson.steps[1].checkpoint).toBeDefined();
        expect(lesson.steps[1].checkpoint.options.length).toBeGreaterThanOrEqual(2);
        expect(lesson.steps[1].checkpoint.explanation).toBeDefined();
      }
    }
  });

  it('validates Chapter 4 in dummy_lms_website/courses_data.json', () => {
    const raw = readFileSync(resolve(__dirname, '../dummy_lms_website/courses_data.json'), 'utf-8');
    const json = JSON.parse(raw);
    const ch4 = json.course.chapters.find((c: any) => c.id === 'ch4');

    expect(ch4).toBeDefined();
    expect(ch4.title).toContain('Mechanics & Conservation Laws');
    expect(ch4.lessons.length).toBeGreaterThan(0);

    const les41 = ch4.lessons[0];
    expect(les41.steps[0].stepType).toBe('explore');
    expect(les41.steps[1].stepType).toBe('predict');
    expect(les41.steps[1].checkpoint.options.length).toBe(4);
  });
});
