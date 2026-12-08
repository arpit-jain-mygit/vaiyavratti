import { resolveApiBase } from '@/api/base-url';
import { ApiError, callApi, setApiToken, setExpiredHandler } from '@/api/client';
import { findRequest, newRequestId } from '@/api/requests';
import { matching } from '@/data/search';

const answer = (status: number, body: unknown = {}) => ({ ok: status < 400, status, json: async () => body }) as Response;
const fetchMock = jest.fn();
const onExpired = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  onExpired.mockReset();
  globalThis.fetch = fetchMock;
  setExpiredHandler(onExpired);
  setApiToken(null);
});

describe('API address', () => {
  it('uses the configured address first', () => {
    expect(resolveApiBase('https://api.example.com/', false, undefined)).toBe('https://api.example.com');
  });
  it('uses the computer running Expo in development', () => {
    expect(resolveApiBase(undefined, true, '192.168.1.5')).toBe('http://192.168.1.5:8080');
  });
  it('refuses a release build without an address', () => {
    expect(() => resolveApiBase(undefined, false, undefined)).toThrow('EXPO_PUBLIC_API_URL');
  });
});

describe('callApi', () => {
  it('sends the sign-in token', async () => {
    setApiToken('t1');
    fetchMock.mockResolvedValue(answer(200, { ok: 1 }));
    await expect(callApi('/x')).resolves.toEqual({ ok: 1 });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer t1');
  });
  it('ends the session on 401', async () => {
    setApiToken('t1');
    fetchMock.mockResolvedValue(answer(401));
    await expect(callApi('/x')).rejects.toMatchObject({ status: 401 });
    expect(onExpired).toHaveBeenCalledTimes(1);
  });
  it('does not treat a wrong login code as an ended session', async () => {
    fetchMock.mockResolvedValue(answer(401));
    await expect(callApi('/auth/otp/verify')).rejects.toBeInstanceOf(ApiError);
    expect(onExpired).not.toHaveBeenCalled();
  });
  it('ignores a late 401 for an older token', async () => {
    setApiToken('old');
    fetchMock.mockImplementation(async () => {
      setApiToken('new');
      return answer(401);
    });
    await expect(callApi('/x')).rejects.toMatchObject({ status: 401 });
    expect(onExpired).not.toHaveBeenCalled();
  });
  it('reports status 0 when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(callApi('/x')).rejects.toMatchObject({ status: 0 });
  });
});

it('findRequest follows the pages until it finds the ID', async () => {
  fetchMock
    .mockResolvedValueOnce(answer(200, { items: [{ id: 'A' }], nextCursor: 'c1' }))
    .mockResolvedValueOnce(answer(200, { items: [{ id: 'B' }], nextCursor: null }));
  await expect(findRequest('B')).resolves.toEqual({ id: 'B' });
  expect(fetchMock.mock.calls[1][0]).toContain('cursor=c1');
});

it('request IDs carry the year and avoid confusing characters', () => {
  expect(newRequestId(new Date(2027, 0, 5))).toMatch(/^SS-2027-[2-9A-HJKMNP-Z]{6}$/);
});

it('search finds a Hindi name however its letters were typed', () => {
  const options = [{ name: 'आर्यिका श्री दृढ़मती माताजी' }, { name: 'मुनि श्री योगसागर जी महाराज' }];
  // ढ़ as one character and as ढ + nukta
  expect(matching(options, '\u0926\u0943\u095D')).toHaveLength(1);
  expect(matching(options, '\u0926\u0943\u0922\u093C')).toHaveLength(1);
  expect(matching(options, options[0].name)).toHaveLength(0);
});
