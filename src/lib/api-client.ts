import type {
  ClassDto,
  CreateClassInput,
  CreateTeacherInput,
  ErrorResponse,
  ListResponse,
  TeacherDto,
} from './index';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (body as ErrorResponse | null)?.error ?? `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }
  return body as T;
}

/** Typed browser client for the app's own REST API. */
export const api = {
  listTeachers: () => request<ListResponse<TeacherDto>>('/api/teachers').then((r) => r.data),
  createTeacher: (input: CreateTeacherInput) =>
    request<TeacherDto>('/api/teachers', { method: 'POST', body: JSON.stringify(input) }),
  listClasses: () => request<ListResponse<ClassDto>>('/api/classes').then((r) => r.data),
  createClass: (input: CreateClassInput) =>
    request<ClassDto>('/api/classes', { method: 'POST', body: JSON.stringify(input) }),
};
