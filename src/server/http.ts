// HTTP layer: request parsing/validation, error-to-JSON mapping and the route handler factory.
import type { z } from 'zod';
import type { ErrorResponse } from '@/lib/schemas';

const MAX_BODY_BYTES = 10 * 1024;

/** An error whose status and message are safe to send to the client. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const errorResponse = (status: number, error: string, headers?: HeadersInit) =>
  Response.json({ error } satisfies ErrorResponse, { status, headers });

type Handler = (request: Request) => Promise<Response>;

/** Known HttpErrors keep their status; anything else becomes an opaque 500 so internals never leak. */
function withErrorHandling(handler: Handler): Handler {
  return async (request) => {
    try {
      return await handler(request);
    } catch (err) {
      if (err instanceof HttpError) return errorResponse(err.status, err.message);
      console.error(`Unhandled error in ${request.method} ${new URL(request.url).pathname}`, err);
      return errorResponse(500, 'An unexpected error occurred. Please try again later.');
    }
  };
}

/** Reads a JSON object body and validates it. Throws 415, 413 or 400 when the request is bad. */
async function parseJsonBody<S extends z.ZodType>(request: Request, schema: S): Promise<z.infer<S>> {
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) {
    throw new HttpError(415, 'Content-Type must be application/json');
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    throw new HttpError(413, 'Request body is too large');
  }
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) throw new HttpError(413, 'Request body is too large');

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(400, [...new Set(result.error.issues.map((i) => i.message))].join('; '));
  }
  return result.data;
}

interface CollectionService<Input> {
  list(): Promise<unknown[]>;
  create(input: Input): Promise<unknown>;
}

/**
 * Handlers for a collection endpoint: GET lists, POST validates and creates, other methods get a 405.
 * The service is resolved lazily (not at import time) so tests can inject a fake one.
 */
export function collectionRoute<S extends z.ZodType>(
  schema: S,
  getService: () => CollectionService<z.infer<S>>,
) {
  const methodNotAllowed = async () => errorResponse(405, 'Method not allowed', { Allow: 'GET, POST' });
  return {
    GET: withErrorHandling(async () => Response.json({ data: await getService().list() })),
    POST: withErrorHandling(async (request) => {
      const created = await getService().create(await parseJsonBody(request, schema));
      return Response.json(created, { status: 201 });
    }),
    PUT: methodNotAllowed,
    PATCH: methodNotAllowed,
    DELETE: methodNotAllowed,
  };
}
