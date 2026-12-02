import { createClassSchema, type ClassDto, type ListResponse } from '@/lib';
import { parseJsonBody, withErrorHandling } from '../http';
import type { ClassService } from './class.service';

/** HTTP layer for /api/classes. The service is resolved lazily so tests can inject a fake. */
export function createClassHandlers(getService: () => ClassService) {
  return {
    GET: withErrorHandling(async () => {
      const data = await getService().list();
      return Response.json({ data } satisfies ListResponse<ClassDto>);
    }),

    POST: withErrorHandling(async (request) => {
      const input = await parseJsonBody(request, createClassSchema);
      const created = await getService().create(input);
      return Response.json(created, { status: 201 });
    }),
  };
}
