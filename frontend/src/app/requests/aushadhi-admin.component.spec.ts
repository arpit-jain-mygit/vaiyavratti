import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { markSignedIn, saveRole } from '../auth/auth-store';
import { AushadhiAdminComponent } from './aushadhi-admin.component';

const REQUEST = {
  id: 'SS-2026-0001',
  sadhu: 'आचार्य श्री',
  med: 'त्रिफला चूर्ण, 200 gms',
  place: 'DJCHC',
  name: 'रमेश जैन',
  sent: '6 दिसंबर',
  status: 'review',
  created_at: '2026-12-06T04:00:00+00:00',
};

// Stubs the API: the list answer and the status answer
function apiAnswers(statusCode: number) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') {
      return { ok: statusCode < 400, status: statusCode, json: async () => ({ ...REQUEST, status: 'arranged' }) } as Response;
    }
    return { ok: true, status: 200, json: async () => ({ items: [REQUEST], nextCursor: null }) } as Response;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('AushadhiAdminComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    markSignedIn('test-token');
    TestBed.configureTestingModule({ imports: [AushadhiAdminComponent], providers: [provideRouter([])] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads the requests and sends the status change to the API', async () => {
    const fetchMock = apiAnswers(200);
    const component = TestBed.createComponent(AushadhiAdminComponent).componentInstance;
    await component.ngOnInit();
    await vi.waitFor(() => expect(component.loaded()).toBe(true));

    await component.setStatus(REQUEST as never, 'arranged');

    // The admin screen asks for everyone's requests, not only the admin's own
    expect(fetchMock.mock.calls[0][0]).toContain('scope=all');
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === 'PATCH');
    expect(patch?.[0]).toContain('/requests/SS-2026-0001/status');
    expect(component.all()[0].status).toBe('arranged');
  });

  it('puts the status back and shows a message when the server refuses (403)', async () => {
    apiAnswers(403);
    const component = TestBed.createComponent(AushadhiAdminComponent).componentInstance;
    component.all.set([REQUEST as never]);

    await component.setStatus(REQUEST as never, 'arranged');

    expect(component.all()[0].status).toBe('review');
    expect(component.message()).toContain('भूमिका');
  });

  it('filters the list by stage', () => {
    const component = TestBed.createComponent(AushadhiAdminComponent).componentInstance;
    component.all.set([REQUEST as never, { ...REQUEST, id: 'SS-2', status: 'delivered' } as never]);
    component.setFilter('delivered');
    expect(component.visible().map((r) => r.id)).toEqual(['SS-2']);
    expect(component.countFor('review')).toBe(1);
  });
});

describe('aushadhi role guard', () => {
  it('lets an Aushadhi admin in and sends anyone else to home', async () => {
    const { aushadhiRoleGuard } = await import('../auth/aushadhi-role.guard');
    const { Router } = await import('@angular/router');
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const run = () => TestBed.runInInjectionContext(() => aushadhiRoleGuard({} as never, {} as never));

    saveRole('aushadhi_admin');
    expect(run()).toBe(true);

    saveRole('sadhu_pratinidhi');
    const back = run() as ReturnType<typeof Router.prototype.createUrlTree>;
    expect(back.toString()).toBe('/home');
  });
});
