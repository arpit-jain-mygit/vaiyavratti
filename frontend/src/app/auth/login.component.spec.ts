import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginComponent } from './login.component';

// The API is stubbed at fetch, so the real auth-store code runs too
function apiAnswers(status: number) {
  const fetchMock = vi.fn().mockResolvedValue({
    status,
    json: async () => ({ verified: true, token: 'test-token' }),
  } as unknown as Response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('LoginComponent', () => {
  let component: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [LoginComponent], providers: [provideRouter([])] });
    component = TestBed.createComponent(LoginComponent).componentInstance;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not call the API for a bad email', async () => {
    const fetchMock = apiAnswers(202);
    component.email.set('not-an-email');
    await component.sendCode();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(component.isError()).toBe(true);
    expect(component.step()).toBe('email');
  });

  it('moves to the code step after the code is sent (202)', async () => {
    const fetchMock = apiAnswers(202);
    component.email.set('ravi@example.com');
    await component.sendCode();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/otp/request'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(component.step()).toBe('code');
    expect(component.isError()).toBe(false);
  });

  it('asks the user to wait when a code was just sent (429)', async () => {
    apiAnswers(429);
    component.email.set('ravi@example.com');
    await component.sendCode();
    expect(component.step()).toBe('email');
    expect(component.isError()).toBe(true);
    expect(component.message()).toContain('एक मिनट');
  });

  it('does not call verify for a code that is not 6 digits', async () => {
    const fetchMock = apiAnswers(200);
    component.step.set('code');
    component.code.set('123');
    await component.checkCode();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(component.isError()).toBe(true);
  });

  it('finishes on the right code (200)', async () => {
    apiAnswers(200);
    component.step.set('code');
    component.email.set('ravi@example.com');
    component.code.set('123456');
    await component.checkCode();
    expect(component.step()).toBe('done');
    expect(component.isError()).toBe(false);
  });

  it('shows the wrong-code message (401) and stays on the code step', async () => {
    apiAnswers(401);
    component.step.set('code');
    component.email.set('ravi@example.com');
    component.code.set('654321');
    await component.checkCode();
    expect(component.step()).toBe('code');
    expect(component.message()).toContain('सही नहीं');
  });

  it('shows the locked message after too many tries (423)', async () => {
    apiAnswers(423);
    component.step.set('code');
    component.email.set('ravi@example.com');
    component.code.set('654321');
    await component.checkCode();
    expect(component.message()).toContain('नया कोड');
  });

  it('shows a network message when the API cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    component.email.set('ravi@example.com');
    await component.sendCode();
    expect(component.step()).toBe('email');
    expect(component.message()).toContain('इंटरनेट');
  });

  it('keeps only digits in the code box', () => {
    const input = document.createElement('input');
    input.value = '12-34 56 78';
    component.onCode({ target: input } as unknown as Event);
    expect(component.code()).toBe('123456');
  });
});
