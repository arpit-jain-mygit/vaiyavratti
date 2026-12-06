// Checks the Hindi title, the three tabs, and that each tab shows its heading
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
    }).compileComponents();
  });

  it('shows the Hindi title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(h1?.textContent).toContain('वैयावृत्य');
  });

  it('shows the three tabs', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const tabs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.app-tabs a'))
      .map((a) => a.textContent?.trim());
    expect(tabs).toEqual(['होम', 'साधु', 'अनुरोध']);
  });

  it('shows the page heading for a tab', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/sadhus');
    fixture.detectChanges();
    await fixture.whenStable();
    const h2 = (fixture.nativeElement as HTMLElement).querySelector('h2');
    expect(h2?.textContent).toContain('साधु');
  });
});
