// Checks that requests are sent as the signed-in person, and that an ended sign-in opens the login screen
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { isSignedIn, markSignedIn } from '../auth/auth-store';
import { listRequests, saveRequest } from './request-store';

const NEW_REQUEST = { id: 'SS-2026-0001', sadhu: 's', med: 'm', place: '', name: '', sent: 'x' };

function apiAnswers(status: number) {
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
    ({ ok: status < 400, status, json: async () => ({ items: [], nextCursor: null }) }) as Response,
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('request store', () => {
  beforeEach(() => {
    localStorage.clear();
    markSignedIn('test-token');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('saves with the sign-in token', async () => {
    const fetchMock = apiAnswers(201);
    await saveRequest(NEW_REQUEST);
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-token',
    });
  });

  it('lists own requests unless all are asked for', async () => {
    const fetchMock = apiAnswers(200);
    await listRequests();
    await listRequests('abc', 'all');
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/requests\?scope=mine$/);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/requests\?scope=all&cursor=abc$/);
  });

  it('opens login with a message when the sign-in has ended (401)', async () => {
    apiAnswers(401);
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    await expect(saveRequest(NEW_REQUEST)).rejects.toThrow('401');

    expect(isSignedIn()).toBe(false);
    const router = TestBed.inject(Router);
    await vi.waitFor(() => expect(router.url).toBe('/login?expired=1'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.notice.error')?.textContent).toContain('फिर से लॉगिन');
  });

  it('keeps the sign-in when the role is refused (403)', async () => {
    apiAnswers(403);
    await expect(listRequests(undefined, 'all')).rejects.toThrow('403');
    expect(isSignedIn()).toBe(true);
  });
});
