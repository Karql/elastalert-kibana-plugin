import type { TypeOf } from '@kbn/config-schema';
import { schema } from '@kbn/config-schema';

export type ConfigType = TypeOf<typeof ConfigSchema>;

export const ConfigSchema = schema.object({
  serverSsl: schema.boolean({ defaultValue: false }),
  serverHost: schema.string({ defaultValue: 'localhost' }),
  serverPort: schema.number({ defaultValue: 3030 }),
  serverPath: schema.string({ defaultValue: '' }),
  serverCustomRequestHeaders: schema.recordOf(schema.string(), schema.string(), {
    defaultValue: {},
  }),
});
