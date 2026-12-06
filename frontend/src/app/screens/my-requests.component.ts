// @ts-nocheck
// GENERATED from canvas-source/project/My-Requests.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-my-requests',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center"><a routerLink="/home" style="color: #fff; font-size: 15px; font-weight: 600">← होम</a><span>मेरे अनुरोध</span></header>
  <main style="flex: 1; padding: 14px 16px 0; overflow: hidden; display: flex; flex-direction: column; gap: 10px">
    <a class="card" routerLink="/track/0412">
      <div style="display: flex; justify-content: space-between; align-items: center"><span class="k">SS-2026-0412</span><span class="chip" style="background: #f7eedb; color: #a8741c">जाँच</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">आचार्य श्री समयसागर जी महाराज</div>
      <div style="font-size: 14px; margin-top: 2px">अर्जुन की छाल, 100 gms</div>
      <div class="k" style="margin-top: 6px">4 दिसंबर, सुबह 10:20</div>
    </a>
    <a class="card" routerLink="/track/0388">
      <div style="display: flex; justify-content: space-between; align-items: center"><span class="k">SS-2026-0388</span><span class="chip" style="background: #e4eee6; color: #2d5a3d">पहुँचाया और दर्ज</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">मुनि श्री योगसागर जी महाराज</div>
      <div style="font-size: 14px; margin-top: 2px">त्रिफला चूर्ण, 200 gms</div>
      <div class="k" style="margin-top: 6px">28 नवंबर, सुबह 9:40</div>
    </a>
<a class="card" routerLink="/track/medicine" style="{{ vm().newStyle }}">
      <div style="display: flex; justify-content: space-between; align-items: center"><span class="k">{{ vm().newId }}</span><span class="chip" style="background: #f7eedb; color: #a8741c">जाँच</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">{{ vm().newSadhu }}</div>
      <div style="font-size: 14px; margin-top: 2px">{{ vm().newMed }}</div>
      <div class="k" style="margin-top: 6px">{{ vm().newSent }}</div>
    </a>
    <a class="card" routerLink="/track/0371">
      <div style="display: flex; justify-content: space-between; align-items: center"><span class="k">SS-2026-0371</span><span class="chip" style="background: #e4eee6; color: #2d5a3d">व्यवस्था हो गई</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">आर्यिका श्री पूर्णमति माताजी</div>
      <div style="font-size: 14px; margin-top: 2px">अश्वगंधा चूर्ण, 100 gms</div>
      <div class="k" style="margin-top: 6px">25 नवंबर, दोपहर 2:15</div>
    </a>
  </main>
  <nav style="position: relative; display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #e3e1da; padding-bottom: 8px">
    <a class="tab" routerLink="/home"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab on" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
  <button (click)="vm().toggleMenu($event)" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button><div style="{{ vm().menuStyle }}"><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a></div>
  </nav>
</div>
`,
  styles: [`
body { margin: 0; }
    a { color: inherit; text-decoration: none; }
    .card { display: block; border: 1px solid #e3e1da; border-radius: 14px; padding: 12px 14px; background: #fff; color: #1d2b3a; }
    .k { font-size: 12px; color: #5f6670; font-weight: 600; }
    .chip { display: inline-block; border-radius: 8px; padding: 4px 8px; font-size: 12px; font-weight: 700; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenMyRequests {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const saved = (() => { try { return JSON.parse(localStorage.getItem("sadhuSevaRequest")); } catch (e) { return null; } })();
    const menuOpen = !!(this.state && this.state.menu);
    return {
      newStyle: saved ? "display: block" : "display: none",
      newId: saved ? saved.id : "",
      newSadhu: saved ? saved.sadhu : "",
      newMed: saved ? saved.med : "",
      newSent: saved ? saved.sent : "",
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
