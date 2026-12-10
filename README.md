# ElastAlert Kibana Plugin

> Create, test and manage [ElastAlert2](https://github.com/jertel/elastalert2) rules within Kibana.

![GitHub release](https://img.shields.io/github/release/karql/elastalert-kibana-plugin.svg)
![Github Releases](https://img.shields.io/github/downloads/karql/elastalert-kibana-plugin/total.svg)
![GitHub stars](https://img.shields.io/github/stars/karql/elastalert-kibana-plugin.svg?style=social&label=Stars)

---

## Features

- List of rules with search, sorting and deleting of multiple rules
- Rule editor with YAML highlighting
- Testing a rule before saving it: full test, count of matching documents or configuration check, over the last days, the days before a date or a custom date range
- Errors of ElastAlert2 (e.g. an invalid rule) shown in the UI

### Rules

![Rules](docs/images/rules-list.png)

### Rule editor

![Rule editor](docs/images/rule-editor.png)

### Rule test

![Rule test](docs/images/rule-test.png)

## Historical background

Fork of [bitsensor/elastalert-kibana-plugin](https://github.com/bitsensor/elastalert-kibana-plugin) Copyright © 2019, BitSensor B.V.

Official repository is not maintained anymore.

Aim of this fork is to support new versions of Kibana (after migration to Kibana New Platform starts from 7.10). Version 2.0.0 brings a new UI following current Kibana patterns, see [CHANGELOG](CHANGELOG.md).

## Requirements
- [ElastAlert2 Server](https://github.com/Karql/elastalert2-server) - a server that runs ElastAlert2 and exposes a REST API for managing rules. Plugin 2.x works with ElastAlert2 Server 5.x and 6.x (testing with a date range requires 6.x).
- Kibana in the exact version the plugin was built for (Kibana plugins are built per Kibana version, see [releases](https://github.com/karql/elastalert-kibana-plugin/releases))

## Installation
Check the [releases](https://github.com/karql/elastalert-kibana-plugin/releases) page to download the latest version of this plugin that is compatible with your Kibana version. Please be aware that you will need a running ElastAlert2 Server to make use of this plugin.

⚠️ If there is no released compatible version with your Kibana then you can build the plugin on your own. In [contribution guide](CONTRIBUTING.md) there is detailed instruction how to do it.

Plugin installation is as simple as executing a command like:

`bin/kibana-plugin install file:////path/to/plugin/elastalertKibanaPlugin-9.6.0.zip`

[Official instruction](https://www.elastic.co/guide/en/kibana/current/kibana-plugins.html#install-plugin-url)

Psst! If you need some examples you can find it in `dev/` folder or [contribution guide](CONTRIBUTING.md)

## Configuration
By default the plugin will connect to `http://localhost:3030`. If your ElastAlert2 Server is running on a different host or port add/change the following options in your `config/kibana.yml` file:

```yaml
elastalertKibanaPlugin.serverSsl: false # https instead of http
elastalertKibanaPlugin.serverHost: localhost
elastalertKibanaPlugin.serverPort: 3030
elastalertKibanaPlugin.serverPath: "" # path prefix, e.g. when the server is behind a reverse proxy
elastalertKibanaPlugin.serverCustomRequestHeaders: # sent with every request to the server, e.g. for a reverse proxy
  X-Custom-header1: "value"
  X-Custom-header2: "value"
```

⚠️ from version 1.4.0 config section name has been changed:
`elastalert-kibana-plugin -> elastalertKibanaPlugin`

## Security

The plugin forwards only the requests it needs (rules and rule testing) to ElastAlert2 Server. Kibana privileges are not checked yet, so every Kibana user who can open the app can manage rules. ElastAlert2 Server has no authentication, keep it reachable only from Kibana.

## Contribution
Please report any issues or suggestions you have on the [issues page](https://github.com/karql/elastalert-kibana-plugin/issues). If you want to create a pull request please check our [contribution guide](CONTRIBUTING.md).

## Troubleshooting

You can find solutions to some problems in [Troubleshooting.md](Troubleshooting.md).

## License

[MIT](LICENSE.md)
