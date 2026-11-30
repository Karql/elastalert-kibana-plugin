import type { TypeOf } from '@kbn/config-schema';

import type { PluginConfigDescriptor, PluginInitializerContext } from '@kbn/core/server';
import { ConfigSchema } from './config';
import { ElastAlertPlugin } from './plugin';

export const config: PluginConfigDescriptor<TypeOf<typeof ConfigSchema>> = {
  schema: ConfigSchema,
};

export const plugin = (context: PluginInitializerContext) => new ElastAlertPlugin(context);
