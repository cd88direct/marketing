// Sentry is a third party, and a contact form post carries a visitor's name, email and message: only the method and
// path leave the Worker, and nothing is collected unless it's asked for here.

/** Drops the query, headers, body, user and breadcrumbs from an event. */
export function scrubEvent(event) {
  let url;
  try {
    const parsed = new URL(event.request?.url ?? "");
    url = parsed.origin + parsed.pathname;
  } catch {
    url = undefined;
  }
  return {
    ...event,
    request: event.request && { method: url ? event.request.method : undefined, url },
    user: undefined,
    breadcrumbs: undefined,
  };
}

/** Undefined, so the SDK stays off, without a DSN: local dev and tests. */
export function sentryOptions(env) {
  if (!env.SENTRY_DSN) return undefined;
  return {
    dsn: env.SENTRY_DSN,
    // scripts/deploy.sh sets it to the commit and uploads source maps under it.
    release: env.SENTRY_RELEASE,
    // The defaults would collect request bodies and headers.
    defaultIntegrations: false,
    // v11 collects every category unless each is turned off here.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 0,
    },
    maxBreadcrumbs: 0,
    initialScope: { tags: { app: "marketing" } },
    beforeSend: scrubEvent,
  };
}
