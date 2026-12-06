// @ts-nocheck
// GENERATED from canvas-source/project/Track-Medicine.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-track-medicine',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center"><a routerLink="/home" style="color: #fff; font-size: 15px; font-weight: 600">← होम</a><span>अनुरोध की स्थिति</span></header>
  <main style="flex: 1; padding: 14px 16px 0; overflow: hidden; display: flex; flex-direction: column; gap: 12px">
    <section style="background: #e4eee6; border-radius: 14px; padding: 12px 14px">
      <div class="k">ट्रैकिंग आईडी</div>
      <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 2px">
        <div style="font-size: 20px; font-weight: 700; color: #2d5a3d; letter-spacing: 0.5px">{{ vm().idTxt }}</div>
        <button aria-label="ट्रैकिंग आईडी कॉपी करें" title="कॉपी करें" (click)="vm().copyId($event)" style="border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 8px; padding: 6px 8px; cursor: pointer; line-height: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
      </div>
    </section>
    <section style="border: 1px solid #e3e1da; border-radius: 14px; padding: 12px 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px">
      <div><div class="k">साधु</div><div class="v">{{ vm().sadhuTxt }}</div></div>
      <div><div class="k">औषधि</div><div class="v">{{ vm().medTxt }}</div></div>
      <div style="grid-column: 1 / -1"><div class="k">पहुँचाने का स्थान</div><div class="v">{{ vm().placeTxt }}</div></div>
      <div><div class="k">अनुरोधकर्ता</div><div class="v">{{ vm().nameTxt }}</div></div>
      <div><div class="k">भेजा गया</div><div class="v">{{ vm().sentTxt }}</div></div>
    </section>
    <section style="display: grid; gap: 14px"><div class="row"><span class="dot" style="background: #2d5a3d; color: #fff"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg></span><div><div style="font-weight: 700">भेजा गया</div><div class="k">{{ vm().sentTxt }}</div></div></div><div class="row"><span class="dot" style="background: #f7eedb; color: #a8741c; border: 2px solid #a8741c">2</span><div><div style="font-weight: 700; color: #a8741c">जाँच</div><div class="k">समन्वयक इसकी जाँच कर रहे हैं</div></div></div><div class="row"><span class="dot" style="background: #e3e1da; color: #5f6670">3</span><div><div style="font-weight: 700; color: #5f6670">व्यवस्था हो गई</div><div class="k">अभी नहीं</div></div></div><div class="row"><span class="dot" style="background: #e3e1da; color: #5f6670">4</span><div><div style="font-weight: 700; color: #5f6670">पहुँचाया और दर्ज</div><div class="k">अभी नहीं</div></div></div></section>
    <button (click)="vm().cancelNow($event)" style="{{ vm().cancelStyle }}">{{ vm().cancelLabel }}</button>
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
    .row { display: grid; grid-template-columns: 30px 1fr; gap: 12px; align-items: start; }
    .dot { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 14px; box-sizing: border-box; }
    .k { font-size: 12px; color: #5f6670; font-weight: 600; }
    .v { font-size: 15px; color: #1d2b3a; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenTrackMedicine {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const saved = (() => { try { return JSON.parse(localStorage.getItem("sadhuSevaRequest")); } catch (e) { return null; } })();
    const D = saved || { id: "SS-2026-0412", sadhu: "आचार्य श्री समयसागर जी महाराज", med: "अर्जुन की छाल, 100 gms", place: "DJCHC - सरोवर जिनालय, मदीनागुड़ा, हैदराबाद", name: "रमेश जैन", sent: "4 दिसंबर, सुबह 10:20" };
    const ID = D.id;
    const cancelled = !!(this.state && this.state.cancelled);
    const live = "width: 100%; min-height: 48px; border: 1px solid #a8741c; background: #fff; color: #a8741c; border-radius: 12px; font-family: inherit; font-size: 15px; font-weight: 600; cursor: pointer";
    const done = "width: 100%; min-height: 48px; border: 1px solid #e3e1da; background: #f5f4ef; color: #5f6670; border-radius: 12px; font-family: inherit; font-size: 15px; font-weight: 600";
    const menuOpen = !!(this.state && this.state.menu);
    return {
      idTxt: ID, sadhuTxt: D.sadhu, medTxt: D.med, placeTxt: D.place, nameTxt: D.name, sentTxt: D.sent,
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),

      copyId: () => navigator.clipboard && navigator.clipboard.writeText(ID),
      cancelStyle: cancelled ? done : live,
      cancelLabel: cancelled ? "अनुरोध रद्द हो गया" : "अनुरोध रद्द करें",
      cancelNow: () => this.setState({ cancelled: true }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
