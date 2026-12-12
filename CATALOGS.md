# A-Parser API & MCP Trusted Catalogs Distribution Checklist

Complete checklist for publishing all official A-Parser SDKs, CLI, OpenAPI spec, n8n node, and MCP server into trusted registries and directories.

## 1. Package Registries (Automated via GitHub Actions on tag `vX.Y.Z`)

| Package / Repo | Registry | Publish Mechanism | One-Time Setup |
| --- | --- | --- | --- |
| `a-parser/api-nodejs` (`a-parser-client`) | npm | GitHub Actions OIDC Trusted Publishing (`--provenance`) | Link `a-parser/api-nodejs` in npmjs.com Trusted Publishers (or set `NPM_TOKEN`) |
| `a-parser/mcp-server` (`a-parser-mcp`) | npm | GitHub Actions OIDC Trusted Publishing (`--provenance`) | Link `a-parser/mcp-server` in npmjs.com Trusted Publishers |
| `a-parser/n8n-nodes-a-parser` | npm + n8n Community Nodes | GitHub Actions OIDC Trusted Publishing (`--provenance`) | Keyword `n8n-community-node-package` auto-indexes in n8n |
| `a-parser/api-python` (`a-parser`) | PyPI | `pypa/gh-action-pypi-publish` (OIDC Trusted Publishing) | Add `a-parser/api-python` in pypi.org Publishing settings |
| `a-parser/api-php` (`a-parser/api-php`) | Packagist / Composer | Packagist GitHub App / webhook | Submit repo once on packagist.org |
| `a-parser/api-perl` (`WWW::AParser`) | CPAN | `cpan-upload` in GitHub Actions | Set `PAUSE_USER` & `PAUSE_PASSWORD` secrets |
| `a-parser/api-go` | pkg.go.dev / Go Modules | Native GitHub tags (`v2.0.0`) + proxy warmup | Zero credentials needed |
| `a-parser/api-csharp` (`AParser`) | NuGet | `dotnet nuget push` in GitHub Actions | Set `NUGET_API_KEY` secret |
| `a-parser/api-rust` (`a-parser`) | crates.io | `cargo publish` in GitHub Actions | Set `CARGO_REGISTRY_TOKEN` secret |
| `a-parser/api-java` (`com.a-parser:a-parser-client`) | Maven Central | Central Portal Publisher / GPG signing | Verify `com.a-parser` namespace + `MAVEN_CENTRAL_*` secrets |
| `a-parser/api-ruby` (`a_parser`) | RubyGems | `rubygems/release-gem` (OIDC Trusted Publishing) | Link `a-parser/api-ruby` in rubygems.org Trusted Publishing |
| `a-parser/cli` (`aparser`) | GitHub Releases + Homebrew + Scoop + Winget | Go cross-compile + tap/bucket update | Create `a-parser/homebrew-tap` & `a-parser/scoop-bucket` repos |

## 2. Trusted MCP Directories & Registries (`a-parser/mcp-server`)

1. **Official MCP Registry** (`https://registry.modelcontextprotocol.io`) — automated via `server.json` + `@modelcontextprotocol/registry-cli publish` in `mcp-server/.github/workflows/release.yml`.
2. **Glama MCP Directory** (`https://glama.ai/mcp/servers`) — submit `https://github.com/a-parser/mcp-server` (auto-reads `README.md`, `package.json`, `server.json`).
3. **Smithery** (`https://smithery.ai`) — submit `https://github.com/a-parser/mcp-server` for 1-click install in Claude/Cursor/Windsurf.
4. **PulseMCP** (`https://www.pulsemcp.com/servers`) — submit `a-parser-mcp` + direct Streamable HTTP `/mcp` docs link.
5. **Awesome MCP Servers** (`punkpeye/awesome-mcp-servers` & `modelcontextprotocol/servers`) — open PR adding A-Parser under Web Scraping / Search / SEO Tools.
6. **Cursor Directory / MCP.so** (`https://mcp.so`) — submit `https://github.com/a-parser/mcp-server`.

## 3. Trusted API & Automation Directories

1. **Postman Public API Network** (`https://www.postman.com/explore`) — import `postman_collection.json` into a public A-Parser workspace.
2. **SwaggerHub / OpenAPI Directory (APIs.guru)** — submit `openapi.json` from `a-parser/api-spec`.
3. **n8n Community Nodes Directory** — auto-discovered from npm once `n8n-nodes-a-parser` is published with `n8n-community-node-package` keyword + submit for n8n Verified Community Node review.
