import { errorResponse } from '@/server/http';

/** JSON 404 for unknown API routes, instead of Next's HTML not-found page. */
const notFound = async () => errorResponse(404, 'Resource not found');

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
