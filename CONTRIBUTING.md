# Development

## Run plugin

See the [kibana contributing guide](https://github.com/elastic/kibana/blob/main/CONTRIBUTING.md).

If you would like to run this plugin:

1) Clone kibana repo: `git clone https://github.com/elastic/kibana.git` and enter to the repo: `cd kibana`
2) Change branch to version you want to use the plugin with e.g.: `git checkout v9.5.5`
3) Install nvm if you don't have
4) Install node: `nvm install $(cat .nvmrc)`
5) Configure node: `nvm use $(cat .nvmrc)`
6) Enable pnpm in the version required by kibana (`packageManager` in `package.json`): `corepack enable` (or `npm install -g pnpm@<version>`)
7) Run: `pnpm kbn clean`
8) Run: `pnpm kbn bootstrap`
9) Clone this repo into plugins directory by: `git clone https://github.com/Karql/elastalert-kibana-plugin.git ./plugins/elastalert-kibana-plugin`
10) Configure kibana (`config/kibana.yml`):

```
server.name: kibana
# localhost works from Windows with WSL2 too, use 0.0.0.0 only to open Kibana from another machine
server.host: localhost
elasticsearch.hosts: [ "http://localhost:9200" ]
elastalertKibanaPlugin.serverSsl: false
elastalertKibanaPlugin.serverHost: localhost
elastalertKibanaPlugin.serverPort: 8030
# Kibana 9.x dev mode adds a SAML Mock IdP login, which needs a SAML realm in elasticsearch
mockIdpPlugin.enabled: false
```

11) Run elastic with ElastAlert2 Server. For test purpose you can use `dev/dev-env/docker-compose.yml` by running in the plugin directory (`cd plugins/elastalert-kibana-plugin`):

`docker compose -p dev-env -f dev/dev-env/docker-compose.yml up -d`

12) Optionally for better errors set `mode: development` in `src/platform/packages/private/kbn-ui-shared-deps-npm/webpack.config.js`
13) In separate terminal enter the plugin directory `cd plugins/elastalert-kibana-plugin` and run `pnpm run dev --watch`
14) Run kibana: `pnpm start` (add `--no-base-path` to open it at `http://localhost:5601` without a random base path). With elastic from `dev/dev-env` (security disabled) no login is needed. Don't use `--oss` with Kibana 9.x: it disables plugins that Discover depends on and the UI fails to start (`unrecognized configuration setting "enableESQL"`).

## Sample data and rules

`dev/dev-env` starts with an empty elastic. To see some results when testing rules, add a few documents:

```bash
for i in 1 2 3; do
  curl -s -X POST "http://localhost:9200/test-logs/_doc?refresh=true" -H 'Content-Type: application/json' \
    -d "{\"@timestamp\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",\"level\":\"error\",\"service\":\"payments\",\"message\":\"Payment gateway timeout $i\"}"
  echo
done
```

A rule which finds them, create it in the plugin and click "Run test" (with "Last days" = 1). The output starts with `Got 3 hits from the last 1 day` and reports `'matches': 1`:

```yaml
name: payments-errors
type: frequency
index: test-logs*
num_events: 2
timeframe:
  minutes: 30
filter:
- query:
    query_string:
      query: "level:error AND service:payments"
alert:
- debug
```

A rule with an error, the test fails and shows the traceback of ElastAlert2:

```yaml
name: broken
type: nope
index: test-logs*
alert:
- debug
```

Useful when developing:
- Swagger UI of ElastAlert2 Server: `http://localhost:8030/swagger-ui/`
- Logs of ElastAlert2 Server: `docker compose -p dev-env -f dev/dev-env/docker-compose.yml logs -f elastalert`
- Saved rules are in `dev/dev-env/tmp/rules`

## Lint

The plugin uses the ESLint config of the Kibana repository. In the plugin directory run:

`pnpm run lint` (`pnpm run lint --fix` fixes formatting)

## Build plugin

1) Use steps 1-9 from the "Run plugin" section.
2) Enter the plugin directory `cd plugins/elastalert-kibana-plugin`
3) Run: `pnpm run build --kibana-version=9.5.5`
4) Build plugin can be found in: `plugins/elastalert-kibana-plugin/build/`

## Testing plugin

To test if plugin works correctly with particular kibana version you can use `dev/test-env/**/*`

1) Copy built plugin into `dev/test-env/kibana/plugins/`
2) Change kibana & plugin version in `dev/test-env/kibana/Dockerfile`
3) Change elastic version in `dev/test-env/docker-compose.yml`
4) Build `docker compose -p test-env -f dev/test-env/docker-compose.yml build`
5) Run `docker compose -p test-env -f dev/test-env/docker-compose.yml up -d`

## Testing plugin with security

To test if plugin works correctly with particular kibana version with security you can use `dev/test-sec-env/**/*`

1) Copy built plugin into `dev/test-sec-env/kibana/plugins/`
2) Change kibana & plugin version in `dev/test-sec-env/kibana/Dockerfile`
3) Change elastic version in `dev/test-sec-env/docker-compose.yml`
4) Build `docker compose -p test-sec-env -f dev/test-sec-env/docker-compose.yml build`
5) Run `docker compose -p test-sec-env -f dev/test-sec-env/docker-compose.yml up -d`
6) Run `docker compose -p test-sec-env -f dev/test-sec-env/docker-compose.yml exec elasticsearch bin/elasticsearch-setup-passwords interactive`
