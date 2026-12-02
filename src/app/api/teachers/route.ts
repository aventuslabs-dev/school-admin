import { createTeacherSchema } from '@/lib/schemas';
import { getServices } from '@/server/container';
import { collectionRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const { GET, POST, PUT, PATCH, DELETE } = collectionRoute(createTeacherSchema, () => getServices().teachers);
