// @ts-nocheck
// GENERATED from canvas-source/project/Profile-s9.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-profile-9',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 15px; font-weight: 600; display: flex; justify-content: space-between; align-items: center"><a routerLink="/directory" style="color: #fff">← सूची पर वापस</a><div style="display: flex; align-items: center; gap: 16px"><a routerLink="/request-medicine" style="color: #fff; font-size: 14px; font-weight: 600">अनुरोध करें</a><a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" title="DJCHC मंदिर का नक्शा" style="color: #fff; line-height: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a></div></header>
  <main class="hide-sb" style="flex: 1; padding: 16px; overflow-y: auto; scrollbar-width: none">
    <div style="height: 130px; border-radius: 18px; background: linear-gradient(160deg, #cfe3df, #eee3c9); display: grid; place-items: center; color: #2d5a3d; font-size: 44px; font-weight: 700">मु</div>
    <h1 style="font-size: 22px; line-height: 1.35; margin: 14px 0 4px">मुनि श्री सुधासागर जी महाराज</h1>
    <p style="margin: 0 0 12px; color: #5f6670; font-size: 14px">कानपुर · विहार में</p>
    <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px">
      <div style="background: #fff; border: 1px solid #e3e1da; border-radius: 12px; padding: 12px 14px">
        <div style="display: flex; justify-content: space-between; align-items: center"><div style="font-size: 13px; color: #5f6670; font-weight: 600">वर्तमान स्थान</div><button (click)="vm().copyAddr($event)" aria-label="पता कॉपी करें" title="पता कॉपी करें" style="border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 8px; padding: 6px 10px; cursor: pointer; line-height: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div>
        <div style="font-size: 15px">कानपुर</div>
        <div style="display: flex; gap: 8px; align-items: flex-start; margin-top: 4px; min-width: 0"><a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="नक्शे पर खोलें" style="flex: none; line-height: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2d5a3d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a><div style="min-width: 0; flex: 1"><div style="{{ vm().addrStyle }}">DJCHC - Sarovar Jinalaya Digambar Jain Mandir, Plot 194B Vishali Nagar Road, Manjeera Pipeline Rd, Madeenaguda, Hyderabad, Telangana 500049</div><button (click)="vm().toggle($event)" style="margin-top: 4px; background: none; border: none; padding: 0; color: #2d5a3d; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer">{{ vm().moreLabel }}</button></div></div>
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="नक्शे पर खोलें" style="display: block"><img src="photos/map-djchc.webp" alt="DJCHC - सरोवर जिनालय दिगंबर जैन मंदिर का नक्शा" style="width: 100%; height: 120px; object-fit: contain; background: #fff; border-radius: 12px; margin-top: 8px; display: block"></a>
        
      </div>
      <div style="background: #fff; border: 1px solid #e3e1da; border-radius: 12px; padding: 12px 14px">
        <div style="font-size: 13px; color: #5f6670; font-weight: 600">प्रतिनिधि</div>
        <div style="display: flex; gap: 10px; align-items: center"><div style="font-size: 15px">संजय पहाड़िया</div><a href="tel:+917708916643" aria-label="प्रतिनिधि को फ़ोन करें" title="फ़ोन करें" style="color: #2d5a3d; line-height: 0; border: 1px solid #2d5a3d; border-radius: 8px; padding: 6px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg></a></div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 4px"><div style="font-size: 14px; font-weight: 600">+91 77089 16643</div><button (click)="vm().copyPhone($event)" aria-label="नंबर कॉपी करें" title="नंबर कॉपी करें" style="border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 8px; padding: 6px 10px; cursor: pointer; line-height: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div>
      </div>
      <div style="background: #fff; border: 1px solid #e3e1da; border-radius: 12px; padding: 12px 14px">
        <div style="font-size: 13px; color: #5f6670; font-weight: 600">अंतिम स्थान अपडेट</div>
        <div style="font-size: 15px">जाँच बाकी</div>
      </div>
    </div>
  </main>
  <nav style="position: relative; display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #e3e1da; padding-bottom: 8px">
    <a class="tab" routerLink="/home"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab on" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
  <button (click)="vm().toggleMenu($event)" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button><div style="{{ vm().menuStyle }}"><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a></div>
  </nav>
</div>
`,
  styles: [`
body { margin: 0; }
    .hide-sb::-webkit-scrollbar { display: none; }
    a { color: inherit; text-decoration: none; }
    .chip { display: inline-block; border: 1px solid #2d5a3d; color: #2d5a3d; border-radius: 8px; padding: 6px 10px; font-size: 13px; font-weight: 600; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenProfile9 {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const ADDR = "DJCHC - Sarovar Jinalaya Digambar Jain Mandir, Plot 194B Vishali Nagar Road, Manjeera Pipeline Rd, Madeenaguda, Hyderabad, Telangana 500049";
    const PHONE = "DJCHC - Sarovar Jinalaya Digambar Jain Mandir, Plot 194B Vishali Nagar Road, Manjeera Pipeline Rd, Madeenaguda, Hyderabad, Telangana 500049";
    const open = !!(this.state && this.state.open);
    const one = "font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis";
    const all = "font-size: 14px; font-weight: 600; line-height: 1.5";
    const menuOpen = !!(this.state && this.state.menu);
    return {
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),

      copyAddr: () => navigator.clipboard && navigator.clipboard.writeText(ADDR),
      copyPhone: () => navigator.clipboard && navigator.clipboard.writeText(PHONE),
      addrStyle: open ? all : one,
      moreLabel: open ? "कम पढ़ें" : "और पढ़ें",
      toggle: () => this.setState({ open: !open }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
