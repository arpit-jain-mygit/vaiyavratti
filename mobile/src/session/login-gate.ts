// Guests can look around the app; an action such as sending a request asks them to log in first.
// The form they filled is kept here meanwhile, so after login they find it as they left it.
import type { Href, useRouter } from 'expo-router';

type Router = ReturnType<typeof useRouter>;

let saved: { form: string; draft: unknown; page: Href } | null = null;

// Keep the form's contents and open the login screen. After login the app opens `page` again (see app/_layout.tsx).
export function loginFirst(router: Router, form: string, draft: unknown, page: Href): void {
  saved = { form, draft, page };
  router.navigate('/login');
}

// The page to open after login, if a form is waiting there
export function pageAfterLogin(): Href | null {
  return saved?.page ?? null;
}

// The guest left login and sign-up without logging in: a later login must not reopen the old form
export function forgetDraft(): void {
  saved = null;
}

// The draft kept for this form, given once
export function takeDraft<T>(form: string): T | undefined {
  if (saved?.form !== form) return undefined;
  const { draft } = saved;
  saved = null;
  return draft as T;
}
