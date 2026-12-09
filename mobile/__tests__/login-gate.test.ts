import { forgetDraft, loginFirst, pageAfterLogin, takeDraft } from '@/session/login-gate';

const router = { navigate: jest.fn() } as never;

it('keeps a guest\'s form until they log in, and gives it back once', () => {
  loginFirst(router, 'request:shastra', { need: 'ग्रंथ' }, '/request');
  expect(pageAfterLogin()).toBe('/request');
  expect(takeDraft('request-medicine')).toBeUndefined();
  expect(takeDraft('request:shastra')).toEqual({ need: 'ग्रंथ' });
  expect(takeDraft('request:shastra')).toBeUndefined();
  expect(pageAfterLogin()).toBeNull();
});

it('forgets the form when the guest leaves login without logging in', () => {
  loginFirst(router, 'request-medicine', { med: 'सौंफ' }, '/request-medicine');
  forgetDraft();
  expect(pageAfterLogin()).toBeNull();
  expect(takeDraft('request-medicine')).toBeUndefined();
});
