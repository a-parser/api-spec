import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('openapi.json is valid OpenAPI 3.1 with all 56 API v2 actions on POST /API/v2', () => {
  const spec = JSON.parse(fs.readFileSync('openapi.json', 'utf8'));
  assert.equal(spec.openapi, '3.1.0');
  const oneOf = spec.components.schemas.ApiV2Request.oneOf;
  const examples = spec.paths['/API/v2'].post.requestBody.content['application/json'].examples;
  assert.equal(oneOf.length, 56);
  assert.equal(Object.keys(examples).length, 56);
  const actions = oneOf.map((s) => s.properties.action.const);
  assert.equal(new Set(actions).size, 56);
  assert.ok(actions.includes('server.ping'));
  assert.ok(actions.includes('tasks.getResults'));
  assert.ok(actions.includes('parsers.writeFile'));
  assert.ok(actions.includes('templates.getTools'));
  assert.ok(actions.includes('files.writeQuery'));
  assert.ok(!actions.some((a) => a.startsWith('js.')));
});

test('postman_collection.json contains all 56 API v2 actions across 11 domain folders', () => {
  const col = JSON.parse(fs.readFileSync('postman_collection.json', 'utf8'));
  assert.ok(col.info.schema.includes('v2.1.0'));
  assert.equal(col.item.length, 11);
  const names = col.item.flatMap((folder) => folder.item.map((req) => req.name));
  assert.equal(names.length, 56);
  assert.equal(new Set(names).size, 56);
  assert.ok(col.item.every((folder) => folder.item.every((req) => req.request.url.raw === '{{aparser_url}}/API/v2')));
});
