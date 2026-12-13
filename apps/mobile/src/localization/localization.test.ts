import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RESOURCES_DIR = path.resolve(
  import.meta.dirname,
  'resources'
);

const LANGUAGES = ['en', 'hi', 'gu', 'mr', 'bn', 'ta', 'te', 'kn'] as const;

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

test('all 8 language resource files exist, parse cleanly, and have zero missing keys', () => {
  const enPath = path.join(RESOURCES_DIR, 'en.json');
  const enData = JSON.parse(fs.readFileSync(enPath, 'utf8')) as Record<string, unknown>;
  const enKeys = flattenKeys(enData).sort();

  assert.ok(enKeys.length > 0, 'en.json should contain translation keys');

  for (const lang of LANGUAGES) {
    const filePath = path.join(RESOURCES_DIR, `${lang}.json`);
    assert.ok(fs.existsSync(filePath), `Missing resource file: ${lang}.json`);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
    const keys = flattenKeys(data).sort();
    const missing = enKeys.filter((k) => !keys.includes(k));
    assert.deepEqual(missing, [], `Missing keys in ${lang}.json: ${missing.join(', ')}`);
  }
});
