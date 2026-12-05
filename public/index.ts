import { ElastAlertPlugin } from './plugin';

// Kibana Platform `plugin()` initializer
export function plugin() {
  return new ElastAlertPlugin();
}
export type { ElastAlertPluginSetup, ElastAlertPluginStart } from './types';
