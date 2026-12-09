import { resolveApiBase } from '@/api/base-url';
import { ApiError, callApi, setApiToken, setExpiredHandler } from '@/api/client';
import { findRequest, newRequestId } from '@/api/requests';
import { parseMobile } from '@/data/mobile-number';
import { SADHUS } from '@/data/sadhus';
import { pickName, textMatches } from '@/data/search';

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
  const name = 'आर्यिका श्री दृढ़मती माताजी';
  // ढ़ as one character and as ढ + nukta
  expect(textMatches(name, '\u0926\u0943\u095D')).toBe(true);
  expect(textMatches(name, '\u0926\u0943\u0922\u093C')).toBe(true);
});

it.each([
  ['yogsagar', '2'],
  ['Yog Sagar', '2'],
  ['samaysagar', '1'],
  ['samay sagar', '1'],
  ['gurumati', '11'],
  ['pariksha', '21'],
  ['sudhasagar', '9'],
  ['dridhmati', '12'],
  ['योगसागर', '2'],
])('search for %s finds the right name', (query, id) => {
  expect(SADHUS.filter((s) => textMatches(s.name, query)).map((s) => s.id)).toContain(id);
});

it('search finds every city in the directory by its English name', () => {
  const english = [
    'bhopal', 'nagpur', 'ranchi', 'mysore', 'mysuru', 'dehradun', 'raipur', 'hyderabad', 'lucknow', 'vadodara', 'jodhpur', 'kanpur', 'patna',
    'guwahati', 'ajmer', 'udaipur', 'bhilwara', 'hubli', 'shimla', 'madurai', 'varanasi',
  ];
  const cities = new Set(SADHUS.flatMap((s) => s.city ?? []));
  const found = english.map((name) => [...cities].filter((city) => textMatches(city, name)));
  expect(english.filter((_, i) => found[i].length !== 1)).toEqual([]);
  expect(new Set(found.flat())).toEqual(cities);
});

it('search does not match unrelated names', () => {
  expect(SADHUS.filter((s) => textMatches(s.name, 'yogsagar'))).toHaveLength(1);
  expect(SADHUS.filter((s) => textMatches(s.name, 'xyz'))).toHaveLength(0);
});

it('mobile numbers are accepted in the usual ways of writing them', () => {
  for (const text of ['9821012345', '98210 12345', '098210-12345', '+91 98210 12345']) expect(parseMobile(text)).toBe('+919821012345');
  for (const text of ['', '12345', '1234567890', '98210123456']) expect(parseMobile(text)).toBeNull();
});

describe('pickName', () => {
  const cities = ['इंदौर', 'भोपाल', 'लखनऊ', 'सागर', 'सूरत'];
  it('finds a city typed in Hindi or English letters', () => {
    expect(pickName(cities, 'इंदौर')).toBe('इंदौर');
    expect(pickName(cities, ' Indore ')).toBe('इंदौर');
    expect(pickName(cities, 'bhopal')).toBe('भोपाल');
    expect(pickName(cities, 'Lucknow')).toBe('लखनऊ');
  });
  it('picks nothing for part of a name or a city not in the list', () => {
    expect(pickName(cities, 'भोपा')).toBeNull();
    expect(pickName(cities, 'खुरई')).toBeNull();
    expect(pickName(cities, '')).toBeNull();
  });
});
