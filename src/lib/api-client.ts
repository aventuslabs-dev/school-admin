import type { ClassDto, CreateClassInput, CreateTeacherInput, ErrorResponse, ListResponse, TeacherDto } from './schemas';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  const init: RequestInit = body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : {};
  const response = await fetch(path, { ...init, cache: 'no-store' }).catch(() => {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError((json as ErrorResponse | null)?.error ?? `Request failed (${response.status})`, response.status);
  }
  return json as T;
}

/** Typed browser client for the app's own REST API. */
export const api = {
  listTeachers: () => request<ListResponse<TeacherDto>>('/api/teachers').then((r) => r.data),
  createTeacher: (input: CreateTeacherInput) => request<TeacherDto>('/api/teachers', input),
  listClasses: () => request<ListResponse<ClassDto>>('/api/classes').then((r) => r.data),
  createClass: (input: CreateClassInput) => request<ClassDto>('/api/classes', input),
};
