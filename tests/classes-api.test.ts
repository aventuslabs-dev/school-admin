import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createClassHandlers } from '@/server/classes/class.handlers';
import type { ClassService } from '@/server/classes/class.service';
import { createTestServices, jsonRequest, ken, mary } from './fakes';

let services: ReturnType<typeof createTestServices>;
let handlers: ReturnType<typeof createClassHandlers>;

beforeEach(async () => {
  services = createTestServices();
  handlers = createClassHandlers(() => services.classService);
  await services.teacherService.register(mary);
  await services.teacherService.register(ken);
});

const class1A = { level: 'Primary 1', name: 'Class 1A', teacherEmail: mary.email };
const post = (body: unknown) => handlers.POST(jsonRequest('/api/classes', body));
const list = () => handlers.GET(new Request('http://localhost/api/classes'));

describe('POST /api/classes', () => {
  it('creates a class and returns 201', async () => {
    const res = await post(class1A);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      level: 'Primary 1',
      name: 'Class 1A',
      formTeacher: { name: 'Mary' },
    });
  });

  it('matches the teacher email case-insensitively', async () => {
    const res = await post({ ...class1A, teacherEmail: 'TeacherMary@GMAIL.com' });
    expect(res.status).toBe(201);
  });

  it('rejects an unknown teacher with 400', async () => {
    const res = await post({ ...class1A, teacherEmail: 'nobody@gmail.com' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'No teacher found with email nobody@gmail.com' });
  });

  it('rejects a teacher who is already a form teacher with 409', async () => {
    await post(class1A);
    const res = await post({ level: 'Primary 2', name: 'Class 2B', teacherEmail: mary.email });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe(
      'Mary (teachermary@gmail.com) is already the form teacher of another class',
    );
  });

  it('rejects a duplicate class name (any case) with 409', async () => {
    await post(class1A);
    const res = await post({ level: 'Primary 1', name: 'class 1a', teacherEmail: ken.email });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('A class named class 1a already exists');
  });

  it.each([
    [{ ...class1A, level: 'Secondary 1' }, 'Level must be one of'],
    [{ ...class1A, name: '   ' }, 'Class name is required'],
    [{ ...class1A, teacherEmail: '' }, 'Teacher email is required'],
    [{ ...class1A, teacherEmail: 'mary' }, 'Teacher email must be a valid email address'],
  ])('rejects invalid input %j with 400', async (body, message) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain(message);
  });
});

describe('GET /api/classes', () => {
  it('returns classes in the spec format', async () => {
    await post(class1A);
    await post({ level: 'Primary 2', name: 'Class 2B', teacherEmail: ken.email });

    const res = await list();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      data: [
        { level: 'Primary 1', name: 'Class 1A', formTeacher: { name: 'Mary' } },
        { level: 'Primary 2', name: 'Class 2B', formTeacher: { name: 'Ken' } },
      ],
    });
  });

  it('hides internal errors behind a generic 500', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failing = createClassHandlers(
      () => ({ list: () => Promise.reject(new Error('connection refused at 10.0.0.5')) }) as unknown as ClassService,
    );

    const res = await failing.GET(new Request('http://localhost/api/classes'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body).toEqual({ error: 'An unexpected error occurred. Please try again later.' });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
