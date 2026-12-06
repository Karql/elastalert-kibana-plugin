# Troubleshooting

## 1. The data in this module is over two months old...

Annoying error:
```
[baseline-browser-mapping] The data in this module is over two months old.  To ensure accurate Baseline data, please update: `npm i baseline-browser-mapping@latest -D`
```

Known issue: https://github.com/elastic/kibana/issues/248642

Can be solved by adding the latest version e.g.: `"baseline-browser-mapping": "2.9.14"` to `package.json` section `resolutions` and execute `pnpm install`.

## 2. Kibana dev mode: `worker exitted unexpectedly with code null`

The optimizer of Kibana builds the bundles in parallel workers, which can run out of memory (e.g. in WSL), the worker is killed by the OOM killer. Limit the number of workers:

```bash
KBN_OPTIMIZER_MAX_WORKERS=2 pnpm start
```

Built bundles are cached, so the next start continues where the previous one failed.

## 3. Kibana dev mode: `Unknown configuration key(s): "xpack.security.authc.providers.saml..."`

Kibana 9.x dev mode adds a SAML Mock IdP login. Disable it in `config/kibana.yml` when elastic has no SAML realm (e.g. `dev/dev-env`):

```yaml
mockIdpPlugin.enabled: false
```

## 4. Kibana dev mode with `--oss`: `unrecognized configuration setting "enableESQL"`

`--oss` disables plugins which Discover depends on (Kibana 9.x), the UI fails to start. Run `pnpm start` without `--oss`.
