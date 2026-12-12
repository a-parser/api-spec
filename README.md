# A-Parser API v2 Specification (OpenAPI 3.1 & Postman)

Machine-readable **OpenAPI 3.1** (`openapi.json`) and **Postman Collection v2.1** (`postman_collection.json`) definitions for the **[A-Parser](https://a-parser.com/en/)** HTTP JSON API v2 (`POST /API/v2`, all **56 methods** across **11 domains**).

Use these schemas to explore every A-Parser endpoint interactively in Postman, Swagger UI, Redoc, or Insomnia, validate request payloads in CI, or generate typed clients for internal tools and languages beyond the official SDKs.

## What Is A-Parser?

**[A-Parser](https://a-parser.com/en/)** is a self-hosted, multi-threaded web scraping and SEO data extraction engine with **[110+ built-in scrapers](https://a-parser.com/en/parsers/)** covering Google, Bing, Yandex, DuckDuckGo, YouTube, Amazon, TikTok, Instagram, domain/WHOIS/DNS lookups, AI search visibility, and full JavaScript/TypeScript custom scrapers. Designed for engineering teams and [developers](https://a-parser.com/en/a-parser-for-developers/), it handles high-concurrency queuing, result templating, scheduling, and proxy lifecycle management on your own server.

## Files Included

| File | Standard | Purpose |
| --- | --- | --- |
| [`openapi.json`](./openapi.json) | OpenAPI 3.1.0 | Complete `POST /API/v2` contract with request examples, response envelopes, and security schemes (`password` in JSON body, `Authorization: Bearer`, `X-API-Key`) |
| [`postman_collection.json`](./postman_collection.json) | Postman Collection v2.1 | Ready-to-import collection grouped into 11 folders with `aparser_url` and `aparser_password` collection variables |
| [`scripts/generate.mjs`](./scripts/generate.mjs) | Node.js generator | Single source of truth for regenerating and testing both specs |

## Quick Start

### Import into Postman

1. Open Postman → **Import** → select [`postman_collection.json`](./postman_collection.json).
2. Set the collection variables `aparser_url` (for example `http://127.0.0.1:9091`) and `aparser_password`.
3. Run **Server → `server.ping`** or **Requests → `requests.run`** immediately.

### Generate a Client or Docs from OpenAPI 3.1

```bash
# Preview locally with Redocly / Swagger UI or generate a client with openapi-generator
npx @openapitools/openapi-generator-cli validate -i openapi.json
```

### Regenerate & Validate Locally

```bash
npm run build
npm test
```

## Covered API v2 Domains (56 Actions)

- **Server (4):** `server.ping`, `server.info`, `server.update`, `server.restart`
- **Config (3):** `config.get`, `config.update`, `config.updateAdvanced`
- **Requests (2):** `requests.run`, `requests.batch`
- **ParserTest (3):** `parserTest.start`, `parserTest.getState`, `parserTest.stop`
- **Templates (3):** `templates.test`, `templates.getTools`, `templates.setTools`
- **Tasks (14):** `tasks.list`, `tasks.create`, `tasks.get`, `tasks.getBatch`, `tasks.getConfig`, `tasks.update`, `tasks.control`, `tasks.move`, `tasks.clearCompleted`, `tasks.getResults`, `tasks.getResultsLink`, `tasks.deleteResults`, `tasks.listLogged`, `tasks.getLogs`
- **Parsers (8):** `parsers.list`, `parsers.getInfo`, `parsers.getAccounts`, `parsers.listFiles`, `parsers.readFile`, `parsers.writeFile`, `parsers.create`, `parsers.delete`
- **Presets (6):** `presets.list`, `presets.get`, `presets.set`, `presets.delete`, `presets.rename`, `presets.setCategory`
- **Proxies (6):** `proxies.list`, `proxies.listCheckers`, `proxies.setCheckerEnabled`, `proxies.restartChecker`, `proxies.setCheckerPreset`, `proxies.deleteCheckerPreset`
- **Scheduler (4):** `scheduler.list`, `scheduler.upsert`, `scheduler.setActive`, `scheduler.delete`
- **Files (3):** `files.list`, `files.writeQuery`, `files.readResult`

## Built-in Proxy Checker & Proxy Plans

A-Parser includes a native **[Proxy Checker](https://a-parser.com/docs/en/guides/proxy-checkers)** supporting HTTP(S) and SOCKS4/5 pools, automated re-checking, geo/speed filtering, and IP ban rotation — all controllable via the 6 `proxies.*` actions documented in this spec.

If you need turnkey proxy supply alongside your own lists, A-Parser provides dedicated proxy services:

- **[Unlimited Proxies](https://a-parser.com/en/pages/proxy-unlimited/)** — starting from **$10/week** with unlimited bandwidth for continuous bulk scraping.
- **[Premium Residential Proxies](https://a-parser.com/en/pages/proxy/)** — **10M+ residential IPs** worldwide starting from **$0.9/GB** (1 GB trial available).
- **[Premium Mix Proxies](https://a-parser.com/en/pages/proxy-premium-mix/)** — high-volume mixed proxy pool starting from **$0.3/GB** (free trial available).

## A-Parser Editions & Pricing

Access to the HTTP JSON API v2 (`POST /API/v2`) requires an **A-Parser Enterprise** license (one-time purchase, self-hosted). Full details at **[a-parser.com/en/pages/buy/](https://a-parser.com/en/pages/buy/)**:

| Edition | Regular Price | Highlights |
| --- | --- | --- |
| **Lite** | **$179** | Google & Yandex scrapers, 3 months of updates, starter proxy bonus |
| **Pro** | **$299** | All 110+ scrapers, custom JS/TS scrapers & presets, 6 months of updates (extra server: **$249**) |
| **Enterprise** | **$479** | Full Pro feature set + HTTP JSON API v2, built-in MCP server, multi-core processing, Redis API (extra server: **$399**) |

Upgrades between editions: **Lite → Pro** `$139`, **Pro → Enterprise** `$199`, **Lite → Enterprise** `$319`. See the [License Overview](https://a-parser.com/docs/en/a-parser/license).

## Documentation & Links

- [A-Parser Website](https://a-parser.com/en/)
- [API v2 Overview](https://a-parser.com/docs/en/api/overview)
- [API v2 Methods Reference](https://a-parser.com/docs/en/api/methods)
- [MCP Server Documentation](https://a-parser.com/docs/en/api/mcp)
- [110+ Built-in Scrapers](https://a-parser.com/en/parsers/)

## License

This specification repository is released under the **MIT License**. Using it against a live server requires a licensed **A-Parser Enterprise** installation.
