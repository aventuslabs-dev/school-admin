import type { z } from 'zod';
import type { ErrorResponse } from '@/lib';
import { BadRequestError, HttpError, UnsupportedMediaTypeError } from './errors';

export const MAX_BODY_BYTES = 10 * 1024;

export function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message } satisfies ErrorResponse, { status });
}

type RouteHandler = (request: Request) => Promise<Response>;

/**
 * Turns thrown errors into `{ "error": "..." }` responses. Known HTTP errors
 * keep their status and message; anything else becomes an opaque 500 so
 * internals (SQL, stack traces) never leak to clients.
 */
export function withErrorHandling(handler: RouteHandler): RouteHandler {
  return async (request) => {
    try {
      return await handler(request);
    } catch (err) {
      if (err instanceof HttpError) {
        return errorResponse(err.status, err.message);
      }
      console.error(`Unhandled error in ${request.method} ${new URL(request.url).pathname}`, err);
      return errorResponse(500, 'An unexpected error occurred. Please try again later.');
    }
  };
}

export const methodNotAllowed = (allowed: string[]) => async () =>
  new Response(JSON.stringify({ error: 'Method not allowed' } satisfies ErrorResponse), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: allowed.join(', ') },
  });

/**
 * Reads a JSON request body and validates it against a schema.
 * @throws HttpError (400/413/415) describing what is wrong with the request.
 */
export async function parseJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.infer<S>> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!/^application\/json\b/i.test(contentType)) {
    throw new UnsupportedMediaTypeError('Content-Type must be application/json');
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    throw new HttpError(413, 'Request body is too large');
  }
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
    throw new HttpError(413, 'Request body is too large');
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new BadRequestError('Request body must be valid JSON');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestError('Request body must be a JSON object');
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    const messages = [...new Set(result.error.issues.map((issue) => issue.message))];
    throw new BadRequestError(messages.join('; '));
  }
  return result.data;
}
