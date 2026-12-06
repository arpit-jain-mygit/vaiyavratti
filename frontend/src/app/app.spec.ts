// Checks that the app loads the ported screens and the old paths still land on home
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { markSignedIn } from './auth/auth-store';

describe('App', () => {
  beforeEach(async () => {
    // Screens need a verified email first, so these tests sign in
    localStorage.clear();
    markSignedIn('test-token');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('creates the frame', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.frame')).toBeTruthy();
  });

  it('empty path opens home (Main screen)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(router.url).toBe('/home');
    expect(fixture.nativeElement.querySelector('app-screen-home')).toBeTruthy();
  });

  it('profile screens use clean URLs', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/profile/1');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-screen-profile-1')).toBeTruthy();
  });
});
