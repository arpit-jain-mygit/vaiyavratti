// @ts-nocheck
// GENERATED from canvas-source/project/Request-Medicine.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-request-medicine',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center"><a routerLink="/home" style="color: #fff; font-size: 15px; font-weight: 600">← वापस</a><span>औषधि और स्वास्थ्य</span></header>
  <main style="flex: 1; padding: 14px 16px 0; overflow: hidden; display: flex; flex-direction: column; gap: 14px">
    <div>
      <div style="{{ vm().lockStyle }}">
        <span>आचार्य श्री समयसागर जी महाराज</span>
        <button (click)="vm().unlock($event)" style="border: none; background: none; color: #2d5a3d; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; padding: 0">बदलें</button>
      </div>
      <div style="{{ vm().openStyle }}">
        <input class="fld" list="sadhus" aria-label="साधु का नाम खोजें" placeholder="साधु का नाम लिखकर खोजें">
        <datalist id="sadhus">
          <option value="आचार्य श्री समयसागर जी महाराज"></option>
          <option value="मुनि श्री योगसागर जी महाराज"></option>
          <option value="आर्यिका श्री गुरुमति माताजी"></option>
          <option value="मुनि श्री गुप्तिसागर जी महाराज"></option>
          <option value="आर्यिका श्री पूर्णमति माताजी"></option>
          <option value="आर्यिका श्री प्रेक्षा श्री माताजी"></option>
        </datalist>
      </div>
    </div>
        <div>
      <div style="position: relative">
        <input class="fld" style="padding-right: 44px" aria-label="दवा या वस्तु का नाम" value="{{ vm().medQ }}" (input)="vm().medInput($event)" (focus)="vm().medFocus($event)" autocomplete="off" placeholder="दवा या वस्तु का नाम *"><button aria-label="साफ़ करें" (click)="vm().medClear($event)" style="{{ vm().medClearStyle }}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div style="{{ vm().medListStyle }}">
          <button (click)="vm().mp0($event)" style="{{ vm().ms0 }}">{{ vm().mn0 }}</button><button (click)="vm().mp1($event)" style="{{ vm().ms1 }}">{{ vm().mn1 }}</button><button (click)="vm().mp2($event)" style="{{ vm().ms2 }}">{{ vm().mn2 }}</button><button (click)="vm().mp3($event)" style="{{ vm().ms3 }}">{{ vm().mn3 }}</button><button (click)="vm().mp4($event)" style="{{ vm().ms4 }}">{{ vm().mn4 }}</button><button (click)="vm().mp5($event)" style="{{ vm().ms5 }}">{{ vm().mn5 }}</button><button (click)="vm().mp6($event)" style="{{ vm().ms6 }}">{{ vm().mn6 }}</button><button (click)="vm().mp7($event)" style="{{ vm().ms7 }}">{{ vm().mn7 }}</button><button (click)="vm().mp8($event)" style="{{ vm().ms8 }}">{{ vm().mn8 }}</button><button (click)="vm().mp9($event)" style="{{ vm().ms9 }}">{{ vm().mn9 }}</button>
        </div>
      </div>
      
    </div>
    <div>
      <input class="fld" aria-label="मात्रा" value="{{ vm().qtyVal }}" placeholder="मात्रा (वैकल्पिक)"><div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; margin-top: 6px"><button (click)="vm().qp0($event)" style="{{ vm().qs0 }}">50 gms</button><button (click)="vm().qp1($event)" style="{{ vm().qs1 }}">100 gms</button><button (click)="vm().qp2($event)" style="{{ vm().qs2 }}">200 gms</button><button (click)="vm().qp3($event)" style="{{ vm().qs3 }}">250 gms</button><button (click)="vm().qp4($event)" style="{{ vm().qs4 }}">500 gms</button><button (click)="vm().qp5($event)" style="{{ vm().qs5 }}">1 kg</button></div>
      
    </div>
    <div>
      <input class="fld" aria-label="पहुँचाने का स्थान" value="DJCHC - सरोवर जिनालय, मदीनागुड़ा, हैदराबाद">
    </div>
    <div>
      <input class="fld" aria-label="आपका नाम" value="{{ vm().nameVal }}" placeholder="{{ vm().namePh }}">
    </div>
    <div>
      <input class="fld" aria-label="आपका मोबाइल नंबर" type="tel" value="{{ vm().mobVal }}" placeholder="{{ vm().mobPh }}">
    </div>
    <button (click)="vm().toggle($event)" style="{{ vm().swStyle }}"><span>किसी और की ओर से अनुरोध कर रहा हूँ</span><span style="{{ vm().trackStyle }}"><span style="width: 18px; height: 18px; border-radius: 50%; background: #fff; display: block"></span></span></button>
    <a routerLink="/track/medicine" (click)="vm().submitReq($event)" style="margin-top: auto; margin-bottom: 12px; background: #2d5a3d; color: #fff; border-radius: 12px; min-height: 50px; display: grid; place-items: center; font-size: 17px; font-weight: 600">अनुरोध भेजें</a>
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
    .lbl { font-size: 13px; font-weight: 600; color: #5f6670; margin: 0 0 4px; }
    .fld { border: 1px solid #cfccc2; background: #fff; border-radius: 12px; min-height: 48px; padding: 10px 12px; font-family: inherit; font-size: 15px; box-sizing: border-box; width: 100%; color: #1d2b3a; }
    .hint { font-size: 12px; color: #5f6670; margin: 4px 0 0; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenRequestMedicine {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const START_LOCKED = true;
    const OWN_NAME = "रमेश जैन";
    const OWN_MOBILE = "+91 98210 45367";
    const other = !!(this.state && this.state.other);
    const locked = this.state && this.state.locked !== undefined ? !!this.state.locked : START_LOCKED;
    const lockOn = "display: flex; align-items: center; justify-content: space-between; border: 1px solid #cfccc2; background: #f5f4ef; border-radius: 12px; min-height: 44px; padding: 10px 12px; font-size: 15px; box-sizing: border-box";
    const UNITS = ["50 gms", "100 gms", "200 gms", "250 gms", "500 gms", "1 kg"];
    const qty = this.state && this.state.qty !== undefined ? this.state.qty : "";
    const chip = "border: 1px solid #cfccc2; background: #fff; color: #1d2b3a; border-radius: 10px; min-height: 36px; padding: 6px 2px; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer";
    const chipOn = "border: 2px solid #2d5a3d; background: #e4eee6; color: #2d5a3d; border-radius: 10px; min-height: 36px; padding: 6px 2px; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer";
    const qtyParts = {};
    UNITS.forEach((u, i) => {
      qtyParts["qs" + i] = u === qty ? chipOn : chip;
      qtyParts["qp" + i] = () => this.setState({ qty: u });
    });
    const menuOpen = !!(this.state && this.state.menu);
    // Medicine search: on-page list (same pattern as the search screen)
    const sRow = "display: block; width: 100%; text-align: left; border: none; border-bottom: 1px solid #e3e1da; background: #fff; padding: 12px; font-family: inherit; font-size: 15px; color: #1d2b3a; cursor: pointer";
    const MEDS = ["अर्जुन की छाल", "त्रिफला चूर्ण", "आँवला चूर्ण", "अश्वगंधा चूर्ण", "तुलसी (पत्ती या अर्क)", "हल्दी चूर्ण", "गिलोय (अर्क)", "सौंफ", "अजवाइन", "अन्य (खुद लिखें)"];
    const medQ = this.state && this.state.medQ !== undefined ? this.state.medQ : "";
    const medOpen = !!(this.state && this.state.medOpen);
    const medMatches = MEDS.filter((n) => n.indexOf(medQ.trim()) >= 0);
    const medParts = {};
    MEDS.forEach((n, i) => {
      medParts["mn" + i] = n;
      medParts["ms" + i] = medMatches.indexOf(n) >= 0 ? sRow : "display: none";
      // "अन्य (खुद लिखें)" means "type your own", so it clears the field instead of filling it
      medParts["mp" + i] = () => this.setState(n.indexOf("अन्य") === 0 ? { medQ: "", medOpen: false } : { medQ: n, medOpen: false });
    });
    const CLEAR_BTN = "position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; border-radius: 50%; border: none; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; padding: 0; cursor: pointer";
    return {
      ...medParts,
      medQ: medQ,
      medClear: () => this.setState({ medQ: "", medOpen: true }),
      medClearStyle: medQ ? CLEAR_BTN : "display: none",
      medInput: (e) => this.setState({ medQ: e.target.value, medOpen: true }),
      medFocus: () => this.setState({ medOpen: true }),
      medListStyle: medOpen && medMatches.length ? "position: absolute; top: 100%; left: 0; right: 0; margin-top: 4px; background: #fff; border: 1px solid #cfccc2; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); max-height: 240px; overflow-y: auto; z-index: 6" : "display: none",
      submitReq: () => {
      const val = (label) => { const el = document.querySelector('[aria-label="' + label + '"]'); return el ? el.value : ''; };
      const qty = val("मात्रा");
      const data = {
        id: "SS-2026-" + String(Math.floor(1000 + Math.random() * 9000)),
        sadhu: locked ? "आचार्य श्री समयसागर जी महाराज" : (val("साधु का नाम खोजें") || "साधु चुना नहीं गया"),
        med: medQ.trim() + (qty ? ", " + qty : ""),
        place: val("पहुँचाने का स्थान"),
        name: val("आपका नाम"),
        sent: new Date().toLocaleString("hi-IN", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }),
      };
      try { localStorage.setItem("sadhuSevaRequest", JSON.stringify(data)); } catch (e) {}
    },
    
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),

      ...qtyParts,
      qtyVal: qty,
      lockStyle: locked ? lockOn : "display: none",
      openStyle: locked ? "display: none" : "display: block",
      unlock: () => this.setState({ locked: false }),
      nameVal: other ? "" : OWN_NAME,
      mobVal: other ? "" : OWN_MOBILE,
      namePh: other ? "जिनकी ओर से अनुरोध है, उनका नाम" : "",
      mobPh: other ? "उनका मोबाइल नंबर" : "",
      swStyle: "display: flex; align-items: center; justify-content: space-between; width: 100%; border: 1px solid #cfccc2; background: #fff; color: #1d2b3a; border-radius: 12px; min-height: 44px; padding: 10px 12px; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; box-sizing: border-box",
      trackStyle: "display: flex; align-items: center; width: 40px; height: 22px; border-radius: 11px; padding: 2px; box-sizing: border-box; flex: none; " + (other ? "justify-content: flex-end; background: #2d5a3d" : "justify-content: flex-start; background: #cfccc2"),
      toggle: () => this.setState({ other: !other }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
