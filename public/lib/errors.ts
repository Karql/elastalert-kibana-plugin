/** Problem Details (RFC 9457) returned by ElastAlert2 Server 6+ */
interface ProblemDetails {
  title?: string;
  status?: number;
  detail?: string;
  errors?: Array<{ detail: string; pointer?: string; parameter?: string }>;
}

/** Error format of ElastAlert2 Server 5 and of Kibana */
interface LegacyError {
  statusCode?: number;
  error?: string;
  message?: string;
}

export interface ErrorInfo {
  title: string;
  message: string;
}

/** Readable title and message of a failed request */
export function getErrorInfo(error: unknown): ErrorInfo {
  const { body, response, message } = (error ?? {}) as {
    body?: unknown;
    response?: Response;
    message?: string;
  };
  const status = response?.status;

  if (body && typeof body === 'object') {
    const problem = body as ProblemDetails & LegacyError;
    const invalidValues = (problem.errors ?? []).map(
      (e) => `${(e.pointer ?? e.parameter ?? '').replace(/^#\//, '')}: ${e.detail}`
    );

    return {
      title:
        [problem.status ?? problem.statusCode ?? status, problem.title ?? problem.error]
          .filter(Boolean)
          .join(' - ') || 'Request failed',
      message: [problem.detail ?? problem.message, ...invalidValues].filter(Boolean).join('\n'),
    };
  }

  if (typeof body === 'string' && body !== '') {
    return { title: status ? `${status} - Request failed` : 'Request failed', message: body };
  }

  return { title: 'Request failed', message: message ?? String(error) };
}

/** `title: message` for toasts */
export function formatError(error: unknown): string {
  const { title, message } = getErrorInfo(error);
  return message ? `${title}: ${message}` : title;
}
