// @ts-nocheck
// GENERATED from canvas-source/project/Done.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-done',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 18px; font-weight: 700">अनुरोध मिल गया</header>
  <main style="flex: 1; padding: 16px; overflow: hidden; display: flex; flex-direction: column; gap: 14px">
    <section style="background: #e4eee6; border-radius: 16px; padding: 18px">
      <h2 style="margin: 0 0 6px; font-size: 19px; color: #2d5a3d">अनुरोध मिल गया</h2>
      <p style="margin: 0; font-size: 15px; line-height: 1.6">समन्वयक इसकी जाँच करेंगे। आपको मोबाइल पर जवाब मिलेगा।</p>
    </section>
    <h2 style="margin: 4px 0 0; font-size: 18px">स्थिति</h2>
    <ol style="margin: 0; padding: 0; list-style: none; display: grid; gap: 12px">
      <li style="display: grid; grid-template-columns: 36px 1fr; gap: 12px; align-items: center">
        <span style="width: 36px; height: 36px; border-radius: 50%; background: #2d5a3d; color: #fff; display: grid; place-items: center; font-weight: 700">1</span>
        <div><b>भेजा गया</b><div style="font-size: 14px; color: #5f6670">हो गया</div></div>
      </li>
      <li style="display: grid; grid-template-columns: 36px 1fr; gap: 12px; align-items: center">
        <span style="width: 36px; height: 36px; border-radius: 50%; background: #f7eedb; color: #a8741c; display: grid; place-items: center; font-weight: 700">2</span>
        <div><b>जाँच</b><div style="font-size: 14px; color: #5f6670">समन्वयक की प्रतीक्षा</div></div>
      </li>
      <li style="display: grid; grid-template-columns: 36px 1fr; gap: 12px; align-items: center">
        <span style="width: 36px; height: 36px; border-radius: 50%; background: #e3e1da; color: #5f6670; display: grid; place-items: center; font-weight: 700">3</span>
        <div><b>पहुँचाया और दर्ज</b><div style="font-size: 14px; color: #5f6670">अभी नहीं</div></div>
      </li>
    </ol>
    <a routerLink="/home" style="margin-top: auto; border: 2px solid #2d5a3d; color: #2d5a3d; border-radius: 12px; min-height: 52px; display: grid; place-items: center; font-size: 17px; font-weight: 600">होम पर वापस</a>
  </main>
  <nav style="position: relative; display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #e3e1da; padding-bottom: 8px">
    <a class="tab" routerLink="/home"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
  <button (click)="vm().toggleMenu($event)" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button><div style="{{ vm().menuStyle }}"><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a></div>
  </nav>
</div>
`,
  styles: [`
body { margin: 0; }
    a { color: inherit; text-decoration: none; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenDone {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const menuOpen = !!(this.state && this.state.menu);
    return {
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
