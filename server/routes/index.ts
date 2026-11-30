import { schema } from '@kbn/config-schema';
import type { IRouter, KibanaResponseFactory, Logger } from '@kbn/core/server';
import type { Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import type { ConfigType } from '../config';

interface RegisterRoutesParams {
  config$: Observable<ConfigType>;
  logger: Logger;
  router: IRouter;
}

// The routes only forward requests to ElastAlert2 Server, Kibana privileges are not checked (yet)
const security = {
  authz: {
    enabled: false as const,
    reason: 'Requests are forwarded to ElastAlert2 Server, Kibana privileges are not checked',
  },
};

const ruleParams = schema.object({ ruleID: schema.string({ minLength: 1 }) });

/**
 * API used by the plugin UI, forwarded to ElastAlert2 Server:
 * - GET    /api/elastalert/rules           -> GET    /rules
 * - GET    /api/elastalert/rules/{ruleID}  -> GET    /rules/{id}
 * - POST   /api/elastalert/rules/{ruleID}  -> POST   /rules/{id}
 * - DELETE /api/elastalert/rules/{ruleID}  -> DELETE /rules/{id}
 * - POST   /api/elastalert/test            -> POST   /test
 *
 * Status codes and bodies of the server responses (including errors) are passed through.
 */
export const registerRoutes = ({ config$, logger, router }: RegisterRoutesParams) => {
  const forward = async (
    response: KibanaResponseFactory,
    method: string,
    path: string,
    body?: unknown
  ) => {
    const config = await firstValueFrom(config$);
    const url = `http${config.serverSsl ? 's' : ''}://${config.serverHost}:${config.serverPort}${
      config.serverPath
    }${path}`;

    logger.debug(`${method} ${url}`);

    let serverResponse: Response;

    try {
      serverResponse = await fetch(url, {
        method,
        headers: {
          ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
          ...config.serverCustomRequestHeaders,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      logger.error(`Request ${method} ${url} to ElastAlert2 Server failed: ${error}`);

      return jsonResponse(response, 502, {
        title: 'ElastAlert2 Server unavailable',
        status: 502,
        detail: `Could not connect to ElastAlert2 Server at ${url}`,
      });
    }

    if (serverResponse.status === 204) {
      return response.noContent();
    }

    // Passed through as is. Problem Details (application/problem+json) are sent as application/json,
    // otherwise the Kibana http client doesn't parse them.
    const contentType = serverResponse.headers.get('content-type') ?? 'application/json';

    return response.custom({
      statusCode: serverResponse.status,
      body: Buffer.from(await serverResponse.arrayBuffer()),
      headers: { 'content-type': contentType.includes('json') ? 'application/json' : contentType },
    });
  };

  router.get(
    { path: '/api/elastalert/rules', security, validate: false },
    async (context, request, response) => forward(response, 'GET', '/rules')
  );

  router.get(
    { path: '/api/elastalert/rules/{ruleID}', security, validate: { params: ruleParams } },
    async (context, request, response) =>
      forward(response, 'GET', `/rules/${encodeURIComponent(request.params.ruleID)}`)
  );

  // Creates or replaces the rule
  router.post(
    {
      path: '/api/elastalert/rules/{ruleID}',
      security,
      validate: {
        params: ruleParams,
        body: schema.object({ yaml: schema.string() }),
      },
    },
    async (context, request, response) =>
      forward(response, 'POST', `/rules/${encodeURIComponent(request.params.ruleID)}`, request.body)
  );

  router.delete(
    { path: '/api/elastalert/rules/{ruleID}', security, validate: { params: ruleParams } },
    async (context, request, response) =>
      forward(response, 'DELETE', `/rules/${encodeURIComponent(request.params.ruleID)}`)
  );

  // Options are validated by ElastAlert2 Server
  router.post(
    {
      path: '/api/elastalert/test',
      security,
      validate: {
        body: schema.object({
          rule: schema.string(),
          options: schema.maybe(schema.recordOf(schema.string(), schema.any())),
        }),
      },
    },
    async (context, request, response) => forward(response, 'POST', '/test', request.body)
  );
};

function jsonResponse(response: KibanaResponseFactory, statusCode: number, body: object) {
  return response.custom({
    statusCode,
    body: Buffer.from(JSON.stringify(body)),
    headers: { 'content-type': 'application/json' },
  });
}
