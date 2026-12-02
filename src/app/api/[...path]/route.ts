import { errorResponse } from '@/server/http';

/** JSON 404 for unknown API routes, instead of Next's HTML not-found page. */
const notFound = async () => errorResponse(404, 'Resource not found');

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
