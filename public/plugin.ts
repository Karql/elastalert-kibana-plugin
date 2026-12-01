import type { AppMountParameters, CoreSetup, CoreStart, Plugin } from '@kbn/core/public';
import { PLUGIN_NAME } from '../common';
import type { ElastAlertPluginSetup, ElastAlertPluginStart } from './types';

export class ElastAlertPlugin implements Plugin<ElastAlertPluginSetup, ElastAlertPluginStart> {
  public setup(core: CoreSetup): ElastAlertPluginSetup {
    core.application.register({
      id: 'elastalert',
      title: PLUGIN_NAME,
      async mount(params: AppMountParameters) {
        // Load the application bundle only when the app is opened
        const { renderApp } = await import('./application');
        const [coreStart] = await core.getStartServices();

        return renderApp(coreStart, params);
      },
    });

    return {};
  }

  public start(core: CoreStart): ElastAlertPluginStart {
    return {};
  }

  public stop() {}
}
