## 2.0.0 (2026-12-07)

### Breaking changes
- Only the API used by the plugin is forwarded to ElastAlert2 Server (rules and rule testing). The generic `GET /api/elastalert/{path*}` proxy was removed, it exposed every GET endpoint of the server to all Kibana users (e.g. `/status/control/stop`)
- Responses of ElastAlert2 Server (status codes and bodies) are passed through. Errors are no longer returned as `200` and a failed `DELETE` is no longer reported as `{ "success": true }`

### Features
- New UI following current Kibana patterns:
  - Rules table with search, sorting, pagination, selection of multiple rules and edit / delete actions
  - Rule editor in a flyout with test options (test type and time range: last days, days before a date or a custom date range, explained in a tooltip) and the test output in a code block with a copy button. The date options require ElastAlert2 Server 6.0.0
  - New rules start from an example rule, a rule name that already exists is rejected
  - Confirmation with the list of rules before deleting
  - Kibana toasts, an empty state and an error state with retry
  - Follows the Kibana theme (including dark mode)
- Support ElastAlert2 Server 6.0.0 errors (Problem Details), including the list of invalid values of validation errors. The error format of ElastAlert2 Server 5.x still works
- `502` with a readable message when ElastAlert2 Server is not reachable

### Bug fixes
- A failed rule test with ElastAlert2 Server 6.0.0 crashed the rule editor
- Saving and deleting rules reported success even when ElastAlert2 Server returned an error
- Errors when loading a rule in the editor were not shown
- Rule ids are URL encoded
- Fix outdated steps in the contribution guide (pnpm, paths, `docker compose`)
- Fix the ESLint config (`pnpm run lint`), the code follows the Kibana code style

### Docs
- README with screenshots of the new UI instead of the old demo gif, features and configuration options
- Contribution guide: sample data, a rule which finds it and a rule with an error for testing during development
- Troubleshooting: Kibana 9.x dev mode (optimizer out of memory, SAML Mock IdP, `--oss`)

### Internal
- Function components with TypeScript types instead of untyped class components and global handlers
- The app is rendered with the Kibana render context, deprecated `EuiOverlayMask` and custom toasts removed
- Dev environments use ElastAlert2 Server 6.0.0, deprecated `es_*` options removed from their `config.json`

## 1.7.3 (2024-11-14)

### Bug fixes
- Migration routes to authz authorization paradigm #61

## 1.7.2 (2024-11-14)

### Bug fixes
- Remove legacy kibana react code editor #53

## 1.7.1 (2024-03-29)

### Bug fixes
- Fix CodeEditor import #50

## 1.7.0 (2024-02-10)

### Features
- Migrate deprecated EUI componentes #38
- Remove not used top navigation
- Some code cleanup 

### Bug fixes
- Fix breadcrumb name

## 1.6.2 (2023-06-14)

### Features
- Update to work with kibana >= 8.7.0

## 1.6.1 (2022-12-11)

### Bugfixes
- Quick fix for deprecated components in kibana >= 8.5.0 

## 1.6.0 (2022-10-24)

### Features
- Add configuration for `serverPath` and `serverCustomRequestHeaders` #34 (@anmoel)

## 1.5.0 (2022-03-11)

### Changes
- Migrate removed EuiCodeEditor to CodeEditor #27 This change also fix dark theme #7

## 1.4.1 (2022-01-20)

### Bug fixes
- Testing rules #9 (required [ElastAlert2 Server](https://github.com/Karql/elastalert2-server) in version >=5.0.0-next.4) 

## 1.4.0 (2021-03-16)

### Features
- Migrate from legacy plugin to Kibana Plaftorm (thanks to: @ch-bas who started this migration)
- Support version Kibana >=7.10.0 <=7.16.2

### Braking changes
- config section name has been changed `elastalert-kibana-plugin -> elastalertKibanaPlugin`

### Bug fixes
- HttpRoutes
> All input (body, query parameters, and URL parameters) must be validated using the `@kbn/config-schema` package. If no validation schema is provided, these values will be empty objects

https://www.elastic.co/guide/en/kibana/current/migrating-legacy-plugins-examples.html#http-routes-migration

- EuiButtonToggle
EuiButtonToggle was removed: https://github.com/elastic/eui/blob/fe426f6f6828b5e9ed88dc82627c54e403801b59/CHANGELOG.md#3000

### Not working / TODO
- Testing rules (probably need changes in ElastAlert Server)
- Show error when delete rule fails
- Fix typings