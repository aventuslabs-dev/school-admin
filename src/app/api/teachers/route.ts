import { getServices } from '@/server/container';
import { methodNotAllowed } from '@/server/http';
import { createTeacherHandlers } from '@/server/teachers/teacher.handlers';

export const dynamic = 'force-dynamic';

const handlers = createTeacherHandlers(() => getServices().teacherService);

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = methodNotAllowed(['GET', 'POST']);
export const PATCH = PUT;
export const DELETE = PUT;
