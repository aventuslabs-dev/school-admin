import { createClassHandlers } from '@/server/classes/class.handlers';
import { getServices } from '@/server/container';
import { methodNotAllowed } from '@/server/http';

export const dynamic = 'force-dynamic';

const handlers = createClassHandlers(() => getServices().classService);

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = methodNotAllowed(['GET', 'POST']);
export const PATCH = PUT;
export const DELETE = PUT;
