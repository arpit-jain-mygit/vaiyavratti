// @ts-nocheck
// GENERATED from canvas-source/project/Main.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { AfterViewInit } from '@angular/core';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';
import { signOut } from '../auth/auth-store';

@Component({
  selector: 'app-screen-home',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', system-ui, sans-serif; display: flex; flex-direction: column; position: relative">
  <div style="{{ vm().menuStyle }}"><div style="{{ vm().roleStyle }}">{{ vm().roleLabel }}</div><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a><a routerLink="/aushadhi" style="{{ vm().aushadhiStyle }}">औषधि अनुरोध (एडमिन)</a><button (click)="vm().signOut($event)" style="display: block; width: 100%; text-align: left; background: none; border: none; border-top: 1px solid #e3e1da; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #9b2c22; font-family: inherit; cursor: pointer">लॉग आउट</button></div>
  <main style="flex: 1; overflow-y: auto; overflow-x: hidden; padding-bottom: 16px">
    <section class="hero">
      <div class="halo" data-a="halo"></div>
      <svg class="mandala" data-a="mandala" viewBox="-100 -100 200 200" fill="none" stroke="#f4d79a" stroke-width="0.9" aria-hidden="true">
        <circle r="96"/><circle r="78"/><circle r="30"/><circle r="14"/>
        <g data-a="petals">
          <ellipse rx="12" ry="34" cy="-50"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(30)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(60)"/>
          <ellipse rx="12" ry="34" cy="-50" transform="rotate(90)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(120)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(150)"/>
          <ellipse rx="12" ry="34" cy="-50" transform="rotate(180)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(210)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(240)"/>
          <ellipse rx="12" ry="34" cy="-50" transform="rotate(270)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(300)"/><ellipse rx="12" ry="34" cy="-50" transform="rotate(330)"/>
        </g>
        <g>
          <path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z"/><path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(45)"/>
          <path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(90)"/><path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(135)"/>
          <path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(180)"/><path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(225)"/>
          <path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(270)"/><path d="M0 -30 Q 10 -15 0 0 Q -10 -15 0 -30z" transform="rotate(315)"/>
        </g>
      </svg>
      <span class="mote" data-a="mote" style="left: 14%; top: 70%"></span>
      <span class="mote" data-a="mote" style="left: 38%; top: 82%"></span>
      <span class="mote" data-a="mote" style="left: 62%; top: 64%"></span>
      <span class="mote" data-a="mote" style="left: 80%; top: 86%"></span>
      <span class="mote" data-a="mote" style="left: 27%; top: 55%"></span>
      <div style="position: relative">
        <div data-a="rise" style="font-size: 13px; color: #f4d79a; font-weight: 600">जय जिनेन्द्र</div>
        <h1 class="brand" data-a="rise">वैयावृत्ति</h1>
        <p data-a="rise" style="margin: 14px 0 0; font-size: 16px; line-height: 1.5; max-width: 270px">साधु-साध्वियों की सेवा में इस अभियान से जुड़ें।</p>
        <div class="quote" data-a="rise">
          <div class="qshow">
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">परस्परोपग्रहो जीवानाम्</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">जीवों का परस्पर उपकार — तत्त्वार्थ सूत्र</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">सम्यग्दर्शनज्ञानचारित्राणि मोक्षमार्गः</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">दर्शन, ज्ञान और चारित्र ही मोक्ष का मार्ग है — तत्त्वार्थ सूत्र 1.1</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">सत्त्वेषु मैत्रीप्रमोदकारुण्यमाध्यस्थ्यानि</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">सब जीवों के प्रति मैत्री, प्रमोद, करुणा और माध्यस्थ्य — तत्त्वार्थ सूत्र 7.11</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">जियो और जीने दो</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">जैन जीवन का मूल संदेश</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">उपयोगो लक्षणम्</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">चेतना (उपयोग) ही जीव की पहचान है — तत्त्वार्थ सूत्र 2.8</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">अहिंसा परमो धर्मः</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">अहिंसा ही परम धर्म है — जैन सिद्धांत</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">वैयावृत्य</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">सेवा करना आभ्यंतर तप है — तत्त्वार्थ सूत्र 9.20</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">साधुसमाधिर्वैयावृत्यकरणम्</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">साधु की समाधि में सहयोग और सेवा — तत्त्वार्थ सूत्र 6.24</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">चौका व मार्ग में सहयोग भी वैयावृत्य है</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">छोटी-सी सेवा भी धर्म है</div>
            </div>
            <div class="qs">
              <div style="font-family: 'Tiro Devanagari Hindi', serif; font-size: 17px">साधर्मी वात्सल्य</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.75); margin-top: 2px">अपने साधर्मी बंधु की सेवा जैन जीवन का मूल भाव है</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section style="padding: 20px 16px 0">
      <p class="section-title" data-a="rise">सेवा के क्षेत्र</p>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        <a class="tile green" data-a="tile" routerLink="/request">
          <span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6"/></svg></span>
          <span class="t">आहार और विहार</span><span class="s">चौका व मार्ग में सहयोग</span>
        </a>
        <a class="tile gold featured" data-a="tile" routerLink="/request-medicine-search">
          <span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19l8-8"/></svg></span>
          <span class="t">औषधि और स्वास्थ्य</span><span class="s">दवा, जाँच और वैद्य</span>
        </a>
        <a class="tile saffron" data-a="tile" routerLink="/request">
          <span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg></span>
          <span class="t">शास्त्र और सामग्री</span><span class="s">ग्रंथ व आवश्यक वस्तुएँ</span>
        </a>
        <a class="tile maroon" data-a="tile" routerLink="/request">
          <span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>
          <span class="t">अन्य वैयावृत्य</span><span class="s">सेवा के अन्य अवसर</span>
        </a>
      </div>

      <a class="dir" data-a="tile" routerLink="/directory">
        <span style="display: flex; flex: none">
          <img src="photos/s1.png" alt="" style="position: relative; z-index: 3">
          <img src="photos/s2.png" alt="" style="margin-left: -10px; position: relative; z-index: 2">
          <img src="photos/s11.png" alt="" style="margin-left: -10px; position: relative; z-index: 1">
        </span>
        <span style="flex: 1; min-width: 0">
          <span style="display: block; font-size: 15px; font-weight: 700">साधु-साध्वी निर्देशिका</span>
          <span style="display: block; font-size: 12.5px; color: #5f6670">विहार और दर्शन की जानकारी</span>
        </span>
        <svg data-a="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a8741c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </a>
    </section>
  </main>
  <nav style="display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #ece6d8; padding-bottom: 8px">
    <a class="tab on" routerLink="/home" aria-current="page"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
    <button (click)="vm().toggleMenu($event)" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button>
  </nav>
</div>
`,
  styles: [`
body { margin: 0; }
    a { color: inherit; text-decoration: none; }
    a:focus-visible, button:focus-visible { outline: 3px solid #a8741c; outline-offset: 2px; }
    .hero { position: relative; overflow: hidden; color: #fff; padding: 28px 20px 28px; border-radius: 0 0 28px 28px;
      background: radial-gradient(120% 90% at 80% 0%, #3f7552 0%, #2d5a3d 45%, #1f4230 100%); }
    .mandala { position: absolute; right: -70px; top: -60px; width: 260px; height: 260px; opacity: 0.32; pointer-events: none; }
    .halo { position: absolute; right: -10px; top: 0; width: 140px; height: 140px; border-radius: 50%; pointer-events: none;
      background: radial-gradient(circle, rgba(244, 201, 120, 0.55) 0%, rgba(244, 201, 120, 0) 70%); }
    .mote { position: absolute; width: 4px; height: 4px; border-radius: 50%; background: #f4d79a; opacity: 0; pointer-events: none; }
    .brand { font-family: 'Tiro Devanagari Hindi', serif; font-size: 30px; line-height: 1.2; margin: 0; }
    .org { font-size: 12.5px; letter-spacing: 0.2px; color: rgba(255,255,255,0.78); margin: 2px 0 0; }
    .quote { margin-top: 18px; padding: 10px 12px; border-left: 3px solid #e3b96a; background: rgba(255,255,255,0.08); border-radius: 0 10px 10px 0; }
    .section-title { font-size: 13px; font-weight: 600; color: #7a6a4f; letter-spacing: 0.3px; margin: 0 0 10px; }
    .tile { position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 8px; border-radius: 18px; padding: 14px 12px 12px; min-height: 116px;
      box-sizing: border-box; color: #fff; border: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; will-change: transform; }
    .tile > * { position: relative; z-index: 1; }
    .tile::after { content: ""; position: absolute; right: -38px; bottom: -46px; width: 112px; height: 112px; border-radius: 50%;
      border: 14px solid rgba(255,255,255,0.09); box-shadow: 0 0 0 10px rgba(255,255,255,0.04); pointer-events: none; }
    .tile::before { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 60%; z-index: 0; pointer-events: none;
      background: linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%);
      transform: translateX(-140%) skewX(-12deg); animation: shine 8s ease-in-out infinite; }
    @keyframes shine { 0%, 70% { transform: translateX(-140%) skewX(-12deg); } 85%, 100% { transform: translateX(260%) skewX(-12deg); } }
    .tile .ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: #fff;
      background: rgba(255,255,255,0.18); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25); }
    .tile .t { font-size: 15.5px; font-weight: 700; line-height: 1.3; }
    .tile .s { font-size: 12.5px; color: rgba(255,255,255,0.88); line-height: 1.35; }
    .tile.green { background: linear-gradient(150deg, #3d7a56 0%, #2d5a3d 55%, #224832 100%); box-shadow: 0 6px 16px rgba(45, 90, 61, 0.28); }
    .tile.gold { background: linear-gradient(150deg, #d3a043 0%, #a8741c 60%, #8c5f14 100%); box-shadow: 0 6px 16px rgba(168, 116, 28, 0.30); }
    .tile.gold::before { animation-delay: 0.5s; }
    .tile.saffron { background: linear-gradient(150deg, #e2884c 0%, #c0632b 60%, #a14f1f 100%); box-shadow: 0 6px 16px rgba(192, 99, 43, 0.28); }
    .tile.saffron::before { animation-delay: 1s; }
    .tile.maroon { background: linear-gradient(150deg, #9b3a46 0%, #7a1f2c 60%, #5f1621 100%); box-shadow: 0 6px 16px rgba(122, 31, 44, 0.28); }
    .tile.maroon::before { animation-delay: 1.5s; }
    .tile.featured .ic { background: #fff; color: #a8741c; box-shadow: none; }
    @media (prefers-reduced-motion: reduce) { .tile::before { animation: none; } }
    .dir { display: flex; align-items: center; gap: 12px; margin-top: 12px; padding: 12px 14px; background: #fff; border: 1px solid #ece6d8; border-radius: 16px; cursor: pointer; }
    .dir img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 0 0 1px #e3d7bd; }
    .tab { text-align: center; padding: 10px 0 4px; font-size: 12.5px; font-weight: 600; color: #6b6f76; min-height: 48px; }
    .tab.on { color: #2d5a3d; }
    /* Quote slideshow: ten quotes, each shown for 2 seconds with a soft fade. Pure CSS, no script. */
    .qshow { position: relative; min-height: 58px; }
    .qs { position: absolute; left: 0; right: 0; top: 0; opacity: 0; animation: qfade 20s ease-in-out infinite both; }
    .qs:nth-child(1) { animation-delay: 0s; }
    .qs:nth-child(2) { animation-delay: 2s; }
    .qs:nth-child(3) { animation-delay: 4s; }
    .qs:nth-child(4) { animation-delay: 6s; }
    .qs:nth-child(5) { animation-delay: 8s; }
    .qs:nth-child(6) { animation-delay: 10s; }
    .qs:nth-child(7) { animation-delay: 12s; }
    .qs:nth-child(8) { animation-delay: 14s; }
    .qs:nth-child(9) { animation-delay: 16s; }
    .qs:nth-child(10) { animation-delay: 18s; }
    @keyframes qfade {
      0% { opacity: 0; transform: translateY(6px); }
      2% { opacity: 1; transform: translateY(0); }
      8% { opacity: 1; transform: translateY(0); }
      10% { opacity: 0; transform: translateY(-4px); }
      100% { opacity: 0; transform: translateY(-4px); }
    }
    @media (prefers-reduced-motion: reduce) { .qs { animation: none; opacity: 0; } .qs:nth-child(1) { opacity: 1; } }
`],
})
export class ScreenHome implements AfterViewInit {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const open = !!(this.state && this.state.menu);
    return {
      menuStyle: open ? "position: absolute; bottom: 70px; right: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !open }),
      // The role the person has (saved at sign-in), shown as a label in the menu
      roleLabel: (() => {
        const names = { platform_admin: 'प्लेटफ़ॉर्म एडमिन', sadhu_pratinidhi: 'साधु प्रतिनिधि', aushadhi_admin: 'औषधि एडमिन' };
        const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('vaiyavratti.role')) || '';
        return names[saved] || '';
      })(),
      roleStyle: (() => {
        const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('vaiyavratti.role')) || '';
        return saved ? 'padding: 10px 16px 6px; font-size: 12px; color: #5f6670; border-bottom: 1px solid #e3e1da' : 'display: none';
      })(),
      // The Aushadhi admin screen: shown only to the roles allowed to open it
      aushadhiStyle: (() => {
        const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('vaiyavratti.role')) || '';
        const allowed = saved === 'aushadhi_admin' || saved === 'platform_admin';
        return allowed ? 'display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #2d5a3d' : 'display: none';
      })(),
      // Ends the sign-in session, then goes to the login screen
      signOut: () => {
        if (typeof signOut === 'function') { signOut().then(() => { location.href = 'login'; }); }
        else { location.href = 'login'; }
      },
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());

  ngAfterViewInit(): void {
    // Prototype componentDidMount: animations and interactions after the first render
    this.componentDidMount();
  }

  componentDidMount(): void {
    // Calm motion: a soft entrance, then slow ambient movement in the header.
    let tries = 0;
    const start = () => {
      const g = window.gsap;
      const q = (s) => Array.from(document.querySelectorAll('[data-a="' + s + '"]'));
      if (!g || !q("tile").length) { if (tries++ < 50) setTimeout(start, 60); return; }
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = g.timeline({ defaults: { ease: "power1.out" } });
      tl.from(q("mandala"), { opacity: 0, scale: 0.9, rotation: -20, duration: 1.6, ease: "sine.out", transformOrigin: "50% 50%" }, 0)
        .from(q("halo"), { opacity: 0, duration: 1.4 }, 0)
        .from(q("rise"), { opacity: 0, y: 10, duration: 0.6, stagger: 0.08 }, 0.15)
        .from(q("tile"), { opacity: 0, y: 12, duration: 0.5, stagger: 0.07 }, 0.45);
      // Never leave content hidden if animation frames are paused (background tab, low-power mode)
      setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 2500);
      // Buttons: soft press, gentle spring back; icon lifts on hover
      q("tile").forEach((el) => {
        const ic = el.querySelector(".ic");
        const down = () => g.to(el, { scale: 0.96, duration: 0.15, ease: "power2.out", overwrite: "auto" });
        const up = () => g.to(el, { scale: 1, duration: 0.6, ease: "back.out(2.2)", overwrite: "auto" });
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointerleave", up);
        el.addEventListener("pointercancel", up);
        if (ic) {
          el.addEventListener("pointerenter", () => g.to(ic, { y: -3, rotation: -6, duration: 0.4, ease: "power2.out" }));
          el.addEventListener("pointerleave", () => g.to(ic, { y: 0, rotation: 0, duration: 0.5, ease: "power2.out" }));
        }
      });
      // Icons breathe very gently, one after another
      g.to(q("tile").map((el) => el.querySelector(".ic")).filter(Boolean), { scale: 1.06, duration: 1.6, ease: "sine.inOut", stagger: { each: 0.4, repeat: -1, yoyo: true }, delay: 1.5 });
      // Directory arrow nudges forward now and then
      g.to(q("arrow"), { x: 4, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 1.5 });
      g.to(q("mandala"), { rotation: "+=360", duration: 120, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
      g.to(q("petals"), { opacity: 0.55, duration: 4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      g.to(q("halo"), { scale: 1.12, opacity: 0.7, duration: 4.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
      q("mote").forEach((m, i) => {
        const d = 7 + i * 1.3;
        g.timeline({ repeat: -1, delay: 1 + i * 1.4 })
          .fromTo(m, { y: 0 }, { y: -80 - i * 6, duration: d, ease: "none" }, 0)
          .fromTo(m, { opacity: 0 }, { opacity: 0.85, duration: d * 0.4, ease: "sine.out" }, 0)
          .to(m, { opacity: 0, duration: d * 0.4, ease: "sine.in" }, d * 0.6);
      });
    };
    start();
    }
}
