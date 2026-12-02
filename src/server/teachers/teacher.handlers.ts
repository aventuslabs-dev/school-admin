import { createTeacherSchema, type ListResponse, type TeacherDto } from '@/lib';
import { parseJsonBody, withErrorHandling } from '../http';
import type { TeacherService } from './teacher.service';

/** HTTP layer for /api/teachers. The service is resolved lazily so tests can inject a fake. */
export function createTeacherHandlers(getService: () => TeacherService) {
  return {
    GET: withErrorHandling(async () => {
      const data = await getService().list();
      return Response.json({ data } satisfies ListResponse<TeacherDto>);
    }),

    POST: withErrorHandling(async (request) => {
      const input = await parseJsonBody(request, createTeacherSchema);
      const teacher = await getService().register(input);
      return Response.json(teacher, { status: 201 });
    }),
  };
}
