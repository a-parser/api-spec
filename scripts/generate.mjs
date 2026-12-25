import fs from 'node:fs';
import path from 'node:path';

const ACTIONS = [
  // server (4)
  { name: 'server.ping', group: 'Server', summary: 'Health check (returns { ok: true, pong: "pong" })', data: null },
  { name: 'server.info', group: 'Server', summary: 'Version, engine, license, canEditJS, thread/task counters, status bar', data: null },
  { name: 'server.update', group: 'Server', summary: 'Check and apply available A-Parser update', data: null },
  { name: 'server.restart', group: 'Server', summary: 'Restart A-Parser process', data: null },
  // config (3)
  { name: 'config.get', group: 'Config', summary: 'Get global configuration and advanced settings (without password)', data: null },
  { name: 'config.update', group: 'Config', summary: 'Partially update global configuration (password changes forbidden)', data: { threadsLimit: 200 } },
  { name: 'config.updateAdvanced', group: 'Config', summary: 'Update advanced settings (crlf, splitNumbers, templateMacros)', data: { crlf: 0, splitNumbers: 0, templateMacros: '' } },
  // requests (2)
  { name: 'requests.run', group: 'Requests', summary: 'Run a single synchronous parser request', data: { parser: 'SE::Google', preset: 'default', query: 'a-parser', rawResults: false, doLog: true } },
  { name: 'requests.batch', group: 'Requests', summary: 'Run a batch of synchronous parser requests', data: { parser: 'SE::Google', preset: 'default', configPreset: 'default', threads: 5, queries: ['query1', 'query2'] } },
  // parserTest (3)
  { name: 'parserTest.start', group: 'ParserTest', summary: 'Start an asynchronous parser test and return uid', data: { parser: 'SE::Google', preset: 'default', query: 'test', debug: false } },
  { name: 'parserTest.getState', group: 'ParserTest', summary: 'Poll asynchronous parser test status and logs by uid', data: { uid: 'test-uid-1' } },
  { name: 'parserTest.stop', group: 'ParserTest', summary: 'Stop a running asynchronous parser test by uid', data: { uid: 'test-uid-1' } },
  // templates (3)
  { name: 'templates.test', group: 'Templates', summary: 'Test a Template Toolkit template against JSON input', data: { template: '[% a %]', json: '{"a":1}', timing: false, prettify: false } },
  { name: 'templates.getTools', group: 'Templates', summary: 'Read global tools.js source code', data: null },
  { name: 'templates.setTools', group: 'Templates', summary: 'Save global tools.js source code (requires canEditJS=true)', data: { content: 'function helper() { return 1; }' } },
  // tasks (14)
  { name: 'tasks.list', group: 'Tasks', summary: 'List active or completed tasks with parsed stats', data: { status: 'active', page: 1 } },
  { name: 'tasks.create', group: 'Tasks', summary: 'Create and enqueue a new parsing task', data: { configPreset: 'default', parsers: [{ parser: 'SE::Google', preset: 'default' }], queries: ['query1', 'query2'] } },
  { name: 'tasks.get', group: 'Tasks', summary: 'Get task state, parsed stats, and optional config', data: { taskId: 42, includeConfig: true } },
  { name: 'tasks.getBatch', group: 'Tasks', summary: 'Get state of multiple tasks in one call', data: { taskIds: [42, 43] } },
  { name: 'tasks.getConfig', group: 'Tasks', summary: 'Get full normalized task configuration', data: { taskId: 42 } },
  { name: 'tasks.update', group: 'Tasks', summary: 'Partially update task configuration (task must be paused/stopped; returns 409 CONFLICT while running)', data: { taskId: 42, config: { prio: 10 } } },
  { name: 'tasks.control', group: 'Tasks', summary: 'Control task lifecycle (start/resume/pause/stop/delete)', data: { taskId: 42, command: 'pause' } },
  { name: 'tasks.move', group: 'Tasks', summary: 'Move task position in queue (start/end/up/down)', data: { taskId: 42, direction: 'start' } },
  { name: 'tasks.clearCompleted', group: 'Tasks', summary: 'Clear completed tasks queue', data: { deleteResultsFiles: false } },
  { name: 'tasks.getResults', group: 'Tasks', summary: 'Read bounded preview of task results file', data: { taskId: 42, maxLines: 200, maxBytes: 32768 } },
  { name: 'tasks.getResultsLink', group: 'Tasks', summary: 'Get single-use direct download URL for task results file (second download returns HTTP 403)', data: { taskId: 42 } },
  { name: 'tasks.deleteResults', group: 'Tasks', summary: 'Delete task results file', data: { taskId: 42 } },
  { name: 'tasks.listLogged', group: 'Tasks', summary: 'List task IDs that have persisted log databases', data: null },
  { name: 'tasks.getLogs', group: 'Tasks', summary: 'Read task log threads, query list, or search log records', data: { taskId: 42, limit: 50 } },
  // parsers (8)
  { name: 'parsers.list', group: 'Parsers', summary: 'List parsers with optional search, category, or editableOnly filter', data: { category: 'SE', editableOnly: false } },
  { name: 'parsers.getInfo', group: 'Parsers', summary: 'Get parser presets, options schema, and normalized result fields', data: { parser: 'SE::Google' } },
  { name: 'parsers.getAccounts', group: 'Parsers', summary: 'Get configured accounts count per parser', data: null },
  { name: 'parsers.listFiles', group: 'Parsers', summary: 'List source files of a custom JS/TS parser', data: { parser: 'JS::Custom' } },
  { name: 'parsers.readFile', group: 'Parsers', summary: 'Read source code of a custom JS/TS parser file', data: { parser: 'JS::Custom', file: 'Custom.ts' } },
  { name: 'parsers.writeFile', group: 'Parsers', summary: 'Save custom JS/TS parser file (requires canEditJS=true)', data: { parser: 'JS::Custom', file: 'Custom.ts', content: 'export class Custom {}' } },
  { name: 'parsers.create', group: 'Parsers', summary: 'Create a new custom JS/TS parser (requires canEditJS=true)', data: { parser: 'JS::MyParser', type: 'ts_v2' } },
  { name: 'parsers.delete', group: 'Parsers', summary: 'Delete a custom JS/TS parser (requires canEditJS=true)', data: { parser: 'JS::MyParser' } },
  // presets (6)
  { name: 'presets.list', group: 'Presets', summary: 'List presets by kind (parser/task/config)', data: { kind: 'parser', parser: 'SE::Google' } },
  { name: 'presets.get', group: 'Presets', summary: 'Read a specific preset', data: { kind: 'parser', parser: 'SE::Google', preset: 'default' } },
  { name: 'presets.set', group: 'Presets', summary: 'Create or update a preset', data: { kind: 'parser', parser: 'SE::Google', preset: 'fast', values: { pagecount: '1' } } },
  { name: 'presets.delete', group: 'Presets', summary: 'Delete a preset', data: { kind: 'parser', parser: 'SE::Google', preset: 'fast' } },
  { name: 'presets.rename', group: 'Presets', summary: 'Rename a task preset', data: { oldName: 'My Task', newName: 'My Task v2' } },
  { name: 'presets.setCategory', group: 'Presets', summary: 'Assign category path to a task preset', data: { preset: 'My Task', category: [{ text: 'SEO', expanded: true }] } },
  // proxies (6)
  { name: 'proxies.list', group: 'Proxies', summary: 'List live proxies as structured objects', data: { checkers: ['default'] } },
  { name: 'proxies.listCheckers', group: 'Proxies', summary: 'Get proxy checkers status and presets', data: null },
  { name: 'proxies.setCheckerEnabled', group: 'Proxies', summary: 'Enable or disable a proxy checker', data: { checker: 'default', enabled: true } },
  { name: 'proxies.restartChecker', group: 'Proxies', summary: 'Restart a proxy checker by name', data: { checker: 'default' } },
  { name: 'proxies.setCheckerPreset', group: 'Proxies', summary: 'Create or update a proxy checker preset (merges defaults; creating a new checker starts it automatically)', data: { checker: 'default', values: { sources: 'http://proxy.example.com/list.txt' } } },
  { name: 'proxies.deleteCheckerPreset', group: 'Proxies', summary: 'Delete a proxy checker preset', data: { checker: 'custom' } },
  // scheduler (4)
  { name: 'scheduler.list', group: 'Scheduler', summary: 'List scheduled tasks and execution log', data: null },
  { name: 'scheduler.upsert', group: 'Scheduler', summary: 'Create or edit a scheduled task', data: { scheduleId: 0, name: 'Hourly Google', config: 'default', nextRun: 1700003600, interval: 3600, limit: 10, active: true, unique: false } },
  { name: 'scheduler.setActive', group: 'Scheduler', summary: 'Enable or disable a scheduled task', data: { scheduleId: 1, active: false } },
  { name: 'scheduler.delete', group: 'Scheduler', summary: 'Delete a scheduled task by scheduleId', data: { scheduleId: 1 } },
  // files (3)
  { name: 'files.list', group: 'Files', summary: 'List files and directories under queries/ or results/', data: { root: 'queries', path: 'batch', limit: 100 } },
  { name: 'files.writeQuery', group: 'Files', summary: 'Write or append a query file under queries/', data: { path: 'batch/keywords.txt', content: 'alpha\nbeta\n', append: false } },
  { name: 'files.readResult', group: 'Files', summary: 'Read a bounded preview of a file under results/', data: { path: 'out.txt', maxLines: 50 } },
];

const examples = {};
const oneOfSchemas = [];

for (const a of ACTIONS) {
  const value = { password: 'YOUR_PASSWORD', action: a.name };
  if (a.data !== null) {
    value.data = a.data;
  }
  examples[a.name] = {
    summary: `[${a.group}] ${a.summary}`,
    value,
  };
  oneOfSchemas.push({
    type: 'object',
    required: ['action'],
    properties: {
      password: {
        type: 'string',
        description: 'A-Parser password (optional when using Authorization: Bearer or X-API-Key header)',
      },
      action: { const: a.name },
      ...(a.data !== null
        ? { data: { type: 'object', additionalProperties: true, example: a.data } }
        : {}),
    },
  });
}

const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'A-Parser HTTP JSON API v2',
    version: '2.0.0',
    description:
      'Official OpenAPI 3.1 specification for A-Parser Enterprise HTTP JSON API v2 (`POST /API/v2`, all 56 methods across 11 domains). Authenticate with `"password"` in JSON body or HTTP header `Authorization: Bearer <password>` / `X-API-Key: <password>`.',
    contact: { name: 'A-Parser Support', url: 'https://a-parser.com/docs/en/api/overview' },
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  servers: [
    { url: 'http://127.0.0.1:9091', description: 'Local A-Parser instance' },
  ],
  security: [{}, { BearerPassword: [] }, { ApiKeyPassword: [] }],
  components: {
    securitySchemes: {
      BearerPassword: {
        type: 'http',
        scheme: 'bearer',
        description: 'A-Parser password passed via Authorization: Bearer <password>',
      },
      ApiKeyPassword: {
        type: 'apiKey',
        in: 'header',
        name: 'X-API-Key',
        description: 'A-Parser password passed via X-API-Key: <password>',
      },
    },
    schemas: {
      ApiV2Request: {
        oneOf: oneOfSchemas,
      },
      ApiV2SuccessResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { const: true },
          data: { description: 'Normalized action-specific response payload' },
        },
      },
      ApiV2ErrorResponse: {
        type: 'object',
        required: ['success', 'error'],
        properties: {
          success: { const: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                enum: [
                  'AUTH_REQUIRED',
                  'LICENSE_REQUIRED',
                  'JS_EDITOR_DISABLED',
                  'PASSWORD_CHANGE_FORBIDDEN',
                  'NOT_FOUND',
                  'CONFLICT',
                  'INVALID_PARAMS',
                  'UNKNOWN_ACTION',
                  'RATE_LIMITED',
                  'REQUEST_TIMEOUT',
                  'UPSTREAM_ERROR',
                ],
              },
              message: { type: 'string' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/API/v2': {
      post: {
        operationId: 'callApiV2Action',
        summary: 'Invoke any of the 56 A-Parser HTTP JSON API v2 actions',
        description:
          'All API v2 actions are invoked via `POST /API/v2` with JSON `{ "password": "...", "action": "<domain.verb>", "data": { ... } }`. Password can alternatively be passed via `Authorization: Bearer <password>` or `X-API-Key: <password>`.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ApiV2Request' },
              examples,
            },
          },
        },
        responses: {
          '200': {
            description: 'Success JSON envelope `{ "success": true, "data": ... }`',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2SuccessResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid parameters (`INVALID_PARAMS`) or unknown action (`UNKNOWN_ACTION`)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
          '401': {
            description: 'Missing or invalid password (`AUTH_REQUIRED`)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
          '403': {
            description: 'Enterprise license required (`LICENSE_REQUIRED`), JS editor disabled (`JS_EDITOR_DISABLED`), or password change forbidden (`PASSWORD_CHANGE_FORBIDDEN`)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Resource not found (`NOT_FOUND`)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Task or resource state conflict (`CONFLICT`), e.g. invalid status command or editing a running task',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
          '504': {
            description: 'Core request timed out (`REQUEST_TIMEOUT`)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiV2ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
};

// Group into Postman Collection v2.1 folders (11 domain folders)
const byGroup = new Map();
for (const a of ACTIONS) {
  if (!byGroup.has(a.group)) byGroup.set(a.group, []);
  const bodyObj = { password: '{{aparser_password}}', action: a.name };
  if (a.data !== null) bodyObj.data = a.data;
  byGroup.get(a.group).push({
    name: a.name,
    request: {
      method: 'POST',
      header: [{ key: 'Content-Type', value: 'application/json' }],
      body: {
        mode: 'raw',
        raw: JSON.stringify(bodyObj, null, 2),
      },
      url: {
        raw: '{{aparser_url}}/API/v2',
        host: ['{{aparser_url}}'],
        path: ['API', 'v2'],
      },
      description: a.summary,
    },
  });
}

const postman = {
  info: {
    name: 'A-Parser HTTP JSON API v2 (All 56 Methods)',
    description: 'Official Postman Collection for A-Parser Enterprise HTTP JSON API v2 (11 domains, 56 methods).',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    version: '2.0.0',
  },
  variable: [
    { key: 'aparser_url', value: 'http://127.0.0.1:9091' },
    { key: 'aparser_password', value: 'YOUR_PASSWORD' },
  ],
  item: [...byGroup.entries()].map(([group, items]) => ({
    name: group,
    item: items,
  })),
};

const outDir = process.cwd();
fs.writeFileSync(path.join(outDir, 'openapi.json'), `${JSON.stringify(openapi, null, 2)}\n`);
fs.writeFileSync(path.join(outDir, 'postman_collection.json'), `${JSON.stringify(postman, null, 2)}\n`);
console.log(`Generated openapi.json (${ACTIONS.length} actions) and postman_collection.json (${byGroup.size} folders)`);
