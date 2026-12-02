import { beforeEach, describe, expect, it } from 'vitest';
import { createTeacherSchema } from '@/lib/schemas';
import { collectionRoute } from '@/server/http';
import { createTestServices, jsonRequest, ken, mary } from './fakes';

let handlers: ReturnType<typeof collectionRoute>;

beforeEach(() => {
  const { teachers } = createTestServices();
  handlers = collectionRoute(createTeacherSchema, () => teachers);
});

const post = (body: unknown, init?: RequestInit) => handlers.POST(jsonRequest('/api/teachers', body, init));
const list = () => handlers.GET(new Request('http://localhost/api/teachers'));

describe('POST /api/teachers', () => {
  it('registers a teacher and returns 201', async () => {
    const res = await post(mary);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual(mary);
  });

  it('normalises email and trims text fields', async () => {
    const res = await post({ ...mary, name: '  Mary ', email: ' TeacherMary@Gmail.com ' });
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ name: 'Mary', email: 'teachermary@gmail.com' });
  });

  it('accepts any subject and non-Singapore contact numbers', async () => {
    const teacher = { ...mary, subject: 'Chemistry', contactNumber: '+1 (415) 555-0100' };
    const res = await post(teacher);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual(teacher);
  });

  it('rejects a duplicate email with 409', async () => {
    await post(mary);
    const res = await post({ ...ken, email: 'TEACHERMARY@gmail.com' });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({
      error: 'A teacher with email teachermary@gmail.com already exists',
    });
  });

  it.each([
    [{ ...mary, name: '' }, 'Name is required'],
    [{ ...mary, name: undefined }, 'Name is required'],
    [{ ...mary, subject: '  ' }, 'Subject is required'],
    [{ ...mary, email: 'not-an-email' }, 'Email must be a valid email address'],
    [{ ...mary, contactNumber: 'call me' }, 'Contact number may only contain'],
    [{ ...mary, contactNumber: '1'.repeat(21) }, 'Contact number must be at most 20'],
    [{ ...mary, contactNumber: 68129414 }, 'Contact number is required'],
    [{ ...mary, name: 'x'.repeat(101) }, 'Name must be at most 100 characters'],
  ])('rejects invalid input %j with 400', async (body, message) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain(message);
  });

  it('reports every invalid field at once', async () => {
    const res = await post({});
    const { error } = await res.json();
    expect(error).toContain('Name is required');
    expect(error).toContain('Email is required');
    expect(error).toContain('Contact number is required');
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await post('{"name": ');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Request body must be valid JSON' });
  });

  it('rejects a non-object body with 400', async () => {
    const res = await post([mary]);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Request body must be a JSON object' });
  });

  it('rejects a non-JSON content type with 415', async () => {
    const res = await post(mary, { headers: { 'Content-Type': 'text/plain' } });
    expect(res.status).toBe(415);
    expect(await res.json()).toEqual({ error: 'Content-Type must be application/json' });
  });

  it('rejects oversized bodies with 413', async () => {
    const res = await post({ ...mary, padding: 'x'.repeat(20_000) });
    expect(res.status).toBe(413);
  });
});

describe('other methods', () => {
  it('returns a JSON 405 with an Allow header', async () => {
    const res = await handlers.DELETE();
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('GET, POST');
    expect(await res.json()).toEqual({ error: 'Method not allowed' });
  });
});

describe('GET /api/teachers', () => {
  it('returns an empty list initially', async () => {
    const res = await list();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: [] });
  });

  it('returns teachers in the spec format, in registration order', async () => {
    await post(mary);
    await post(ken);
    expect(await (await list()).json()).toEqual({ data: [mary, ken] });
  });
});
