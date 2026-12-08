import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { markSignedIn } from './auth-store';
import { signedInGuard } from './signed-in.guard';

describe('signedInGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('sends a visitor who has not verified to /login', () => {
    const result = TestBed.runInInjectionContext(() => signedInGuard({} as never, {} as never));
    expect(result).not.toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/login');
  });

  it('lets a visitor through after a verified sign-in', () => {
    markSignedIn('test-token');
    const result = TestBed.runInInjectionContext(() => signedInGuard({} as never, {} as never));
    expect(result).toBe(true);
  });
});
