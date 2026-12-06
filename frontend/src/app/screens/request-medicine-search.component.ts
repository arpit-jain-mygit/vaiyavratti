// @ts-nocheck
// GENERATED from canvas-source/project/Request-Medicine-Search.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-request-medicine-search',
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
        <input class="fld" style="padding-right: 44px" aria-label="साधु का नाम खोजें" value="{{ vm().sadhuQ }}" (input)="vm().sadhuInput($event)" (focus)="vm().sadhuFocus($event)" autocomplete="off" placeholder="साधु का नाम लिखकर खोजें"><button aria-label="साफ़ करें" (click)="vm().sadhuClear($event)" style="{{ vm().sadhuClearStyle }}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div style="{{ vm().listStyle }}"><button (click)="vm().sp0($event)" style="{{ vm().ss0 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si0 }}" alt="" style="{{ vm().sim0 }}"><span style="{{ vm().sid0 }}">{{ vm().sin0 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn0 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd0 }}</span></span></button><button (click)="vm().sp1($event)" style="{{ vm().ss1 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si1 }}" alt="" style="{{ vm().sim1 }}"><span style="{{ vm().sid1 }}">{{ vm().sin1 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn1 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd1 }}</span></span></button><button (click)="vm().sp2($event)" style="{{ vm().ss2 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si2 }}" alt="" style="{{ vm().sim2 }}"><span style="{{ vm().sid2 }}">{{ vm().sin2 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn2 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd2 }}</span></span></button><button (click)="vm().sp3($event)" style="{{ vm().ss3 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si3 }}" alt="" style="{{ vm().sim3 }}"><span style="{{ vm().sid3 }}">{{ vm().sin3 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn3 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd3 }}</span></span></button><button (click)="vm().sp4($event)" style="{{ vm().ss4 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si4 }}" alt="" style="{{ vm().sim4 }}"><span style="{{ vm().sid4 }}">{{ vm().sin4 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn4 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd4 }}</span></span></button><button (click)="vm().sp5($event)" style="{{ vm().ss5 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si5 }}" alt="" style="{{ vm().sim5 }}"><span style="{{ vm().sid5 }}">{{ vm().sin5 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn5 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd5 }}</span></span></button><button (click)="vm().sp6($event)" style="{{ vm().ss6 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si6 }}" alt="" style="{{ vm().sim6 }}"><span style="{{ vm().sid6 }}">{{ vm().sin6 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn6 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd6 }}</span></span></button><button (click)="vm().sp7($event)" style="{{ vm().ss7 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si7 }}" alt="" style="{{ vm().sim7 }}"><span style="{{ vm().sid7 }}">{{ vm().sin7 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn7 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd7 }}</span></span></button><button (click)="vm().sp8($event)" style="{{ vm().ss8 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si8 }}" alt="" style="{{ vm().sim8 }}"><span style="{{ vm().sid8 }}">{{ vm().sin8 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn8 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd8 }}</span></span></button><button (click)="vm().sp9($event)" style="{{ vm().ss9 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si9 }}" alt="" style="{{ vm().sim9 }}"><span style="{{ vm().sid9 }}">{{ vm().sin9 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn9 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd9 }}</span></span></button><button (click)="vm().sp10($event)" style="{{ vm().ss10 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si10 }}" alt="" style="{{ vm().sim10 }}"><span style="{{ vm().sid10 }}">{{ vm().sin10 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn10 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd10 }}</span></span></button><button (click)="vm().sp11($event)" style="{{ vm().ss11 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si11 }}" alt="" style="{{ vm().sim11 }}"><span style="{{ vm().sid11 }}">{{ vm().sin11 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn11 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd11 }}</span></span></button><button (click)="vm().sp12($event)" style="{{ vm().ss12 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si12 }}" alt="" style="{{ vm().sim12 }}"><span style="{{ vm().sid12 }}">{{ vm().sin12 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn12 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd12 }}</span></span></button><button (click)="vm().sp13($event)" style="{{ vm().ss13 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si13 }}" alt="" style="{{ vm().sim13 }}"><span style="{{ vm().sid13 }}">{{ vm().sin13 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn13 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd13 }}</span></span></button><button (click)="vm().sp14($event)" style="{{ vm().ss14 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si14 }}" alt="" style="{{ vm().sim14 }}"><span style="{{ vm().sid14 }}">{{ vm().sin14 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn14 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd14 }}</span></span></button><button (click)="vm().sp15($event)" style="{{ vm().ss15 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si15 }}" alt="" style="{{ vm().sim15 }}"><span style="{{ vm().sid15 }}">{{ vm().sin15 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn15 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd15 }}</span></span></button><button (click)="vm().sp16($event)" style="{{ vm().ss16 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si16 }}" alt="" style="{{ vm().sim16 }}"><span style="{{ vm().sid16 }}">{{ vm().sin16 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn16 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd16 }}</span></span></button><button (click)="vm().sp17($event)" style="{{ vm().ss17 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si17 }}" alt="" style="{{ vm().sim17 }}"><span style="{{ vm().sid17 }}">{{ vm().sin17 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn17 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd17 }}</span></span></button><button (click)="vm().sp18($event)" style="{{ vm().ss18 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si18 }}" alt="" style="{{ vm().sim18 }}"><span style="{{ vm().sid18 }}">{{ vm().sin18 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn18 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd18 }}</span></span></button><button (click)="vm().sp19($event)" style="{{ vm().ss19 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si19 }}" alt="" style="{{ vm().sim19 }}"><span style="{{ vm().sid19 }}">{{ vm().sin19 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn19 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd19 }}</span></span></button><button (click)="vm().sp20($event)" style="{{ vm().ss20 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si20 }}" alt="" style="{{ vm().sim20 }}"><span style="{{ vm().sid20 }}">{{ vm().sin20 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn20 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd20 }}</span></span></button><button (click)="vm().sp21($event)" style="{{ vm().ss21 }}"><span style="width: 40px; height: 40px; border-radius: 50%; background: #e4eee6; overflow: hidden; display: grid; place-items: center; flex: none"><img src="{{ vm().si21 }}" alt="" style="{{ vm().sim21 }}"><span style="{{ vm().sid21 }}">{{ vm().sin21 }}</span></span><span style="display: grid; gap: 2px; min-width: 0"><span style="font-weight: 600">{{ vm().sn21 }}</span><span style="font-size: 12px; color: #5f6670">{{ vm().sd21 }}</span></span></button></div>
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
export class ScreenRequestMedicineSearch {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const START_LOCKED = false;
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
    // Sadhu search: every sadhu, Sadhus (आचार्य/मुनि) first, each with photo or initial
    const SADHUS = ["आचार्य श्री समयसागर जी महाराज", "मुनि श्री योगसागर जी महाराज", "मुनि श्री नियमसागर जी महाराज", "मुनि श्री गुप्तिसागर जी महाराज", "आचार्य श्री प्रमुख सागर जी महाराज", "आर्यिका श्री गुरुमती माताजी", "आर्यिका श्री मृदुमती माताजी", "आर्यिका श्री परीक्षा माताजी", "आर्यिका श्री प्रेक्षा माताजी", "मुनि श्री चेतनसागर जी महाराज", "मुनि श्री ओमसागर जी महाराज", "मुनि श्री संयमसागर जी महाराज", "मुनि श्री सुधासागर जी महाराज", "मुनि श्री प्रमाणसागर जी महाराज", "आर्यिका श्री दृढ़मती माताजी", "आर्यिका श्री ऋजुमती माताजी", "आर्यिका श्री तपोमती माताजी", "आर्यिका श्री सत्यमती माताजी", "आर्यिका श्री गुणमती माताजी", "आर्यिका श्री जिनमती माताजी", "आर्यिका श्री निर्णयमती माताजी", "आर्यिका श्री उज्ज्वलमती माताजी"];
    const SPHOTOS = ["photos/s1.png", "photos/s2.png", "photos/s3.png", "photos/s7.png", "photos/s23.webp", "photos/s11.png", "photos/s13.png", "photos/s21.webp", "photos/s22.png", "", "", "", "", "", "", "", "", "", "", "", "", ""];
    const sq = this.state && this.state.sq !== undefined ? this.state.sq : "";
    const sOpen = !!(this.state && this.state.sOpen);
    const sPick = this.state && this.state.pick ? this.state.pick : null;
    const sMatches = SADHUS.filter((n) => n.indexOf(sq.trim()) >= 0);
    const sRow = "display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; border: none; border-bottom: 1px solid #e3e1da; background: #fff; padding: 10px 12px; font-family: inherit; font-size: 15px; color: #1d2b3a; cursor: pointer";
    const photoSrc = (p) => (p && window.SS_PHOTOS && window.SS_PHOTOS[p]) || p || "";
    const sParts = {};
    SADHUS.forEach((n, i) => {
      const pic = SPHOTOS[i];
      const initial = Array.from(n.split(" श्री ")[1] || n)[0] || "";
      sParts["sn" + i] = n;
      sParts["sd" + i] = n.split(" श्री")[0];
      sParts["ss" + i] = sMatches.indexOf(n) >= 0 ? sRow : "display: none";
      sParts["si" + i] = photoSrc(pic);
      sParts["sim" + i] = pic ? "width: 40px; height: 40px; object-fit: cover; display: block" : "display: none";
      sParts["sin" + i] = initial;
      sParts["sid" + i] = pic ? "display: none" : "font-weight: 700; font-size: 16px; color: #2d5a3d";
      sParts["sp" + i] = () => this.setState({ pick: n, sq: n, sOpen: false });
    });
    // Medicine search: same on-page list pattern as the sadhu search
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
      ...sParts,
      ...medParts,
      medQ: medQ,
      medClear: () => this.setState({ medQ: "", medOpen: true }),
      medClearStyle: medQ ? CLEAR_BTN : "display: none",
      medInput: (e) => this.setState({ medQ: e.target.value, medOpen: true }),
      medFocus: () => this.setState({ medOpen: true }),
      medListStyle: medOpen && medMatches.length ? "position: absolute; top: 100%; left: 0; right: 0; margin-top: 4px; background: #fff; border: 1px solid #cfccc2; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); max-height: 240px; overflow-y: auto; z-index: 6" : "display: none",
      sadhuQ: sq,
      sadhuClear: () => this.setState({ sq: "", pick: null, sOpen: true }),
      sadhuClearStyle: sq ? CLEAR_BTN : "display: none",
      sadhuInput: (e) => this.setState({ sq: e.target.value, pick: null, sOpen: true }),
      sadhuFocus: () => this.setState({ sOpen: true }),
      listStyle: sOpen && sMatches.length ? "position: absolute; top: 100%; left: 0; right: 0; margin-top: 4px; background: #fff; border: 1px solid #cfccc2; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); max-height: 340px; overflow-y: auto; z-index: 6" : "display: none",
      submitReq: () => {
      const val = (label) => { const el = document.querySelector('[aria-label="' + label + '"]'); return el ? el.value : ''; };
      const qty = val("मात्रा");
      const data = {
        id: "SS-2026-" + String(Math.floor(1000 + Math.random() * 9000)),
        sadhu: locked ? "आचार्य श्री समयसागर जी महाराज" : (sPick || sq.trim() || "साधु चुना नहीं गया"),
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
      openStyle: locked ? "display: none" : "display: block; position: relative",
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
