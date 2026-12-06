// Hand-written (not generated): My-Requests lists the requests saved through the API.
// The prototype screen only shows one saved request, so this file replaces the generated one.
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SavedRequest, listRequests } from './request-store';

@Component({
  selector: 'app-my-requests-list',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center"><a routerLink="/home" style="color: #fff; font-size: 15px; font-weight: 600">← होम</a><span>मेरे अनुरोध</span></header>
  <main style="flex: 1; min-height: 0; padding: 14px 16px 0; overflow-y: auto; display: flex; flex-direction: column; gap: 10px">
    @if (!loaded()) {
    <div class="card skel"></div>
    <div class="card skel"></div>
    <div class="card skel"></div>
    }
    @if (loaded() && saved().length === 0) {
    <div class="empty">
      <div style="font-size: 16px; font-weight: 700">अभी कोई अनुरोध नहीं है</div>
      <div class="k" style="margin-top: 6px">जब आप औषधि का अनुरोध करेंगे, वह यहाँ दिखेगा।</div>
      <a class="more" routerLink="/request" style="display: inline-block; margin-top: 14px">नया अनुरोध करें</a>
    </div>
    }
    @for (r of saved(); track r.id) {
    <a class="card" routerLink="/track/medicine">
      <div style="display: flex; justify-content: space-between; align-items: center"><span style="display: flex; align-items: center; gap: 6px"><span class="k">{{ r.id }}</span><button class="copy" [class.done]="copied() === r.id" (click)="copyId(r.id, $event)" aria-label="आईडी कॉपी करें" title="आईडी कॉपी करें">@if (copied() === r.id) {<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>} @else {<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>}</button></span><span class="chip" style="background: #f7eedb; color: #a8741c">जाँच</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">{{ r.sadhu }}</div>
      <div style="font-size: 14px; margin-top: 2px">{{ r.med }}</div>
      <div class="k" style="margin-top: 6px">{{ r.sent }}</div>
    </a>
    }
    @if (saved().length > 0) {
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
    <a class="card" routerLink="/track/0371">
      <div style="display: flex; justify-content: space-between; align-items: center"><span class="k">SS-2026-0371</span><span class="chip" style="background: #e4eee6; color: #2d5a3d">व्यवस्था हो गई</span></div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">आर्यिका श्री पूर्णमति माताजी</div>
      <div style="font-size: 14px; margin-top: 2px">अश्वगंधा चूर्ण, 100 gms</div>
      <div class="k" style="margin-top: 6px">25 नवंबर, दोपहर 2:15</div>
    </a>
    }
  </main>
  @if (nextCursor()) {
  <div style="padding: 10px 16px 6px; background: #fff; display: flex; justify-content: center">
    <button class="more" (click)="loadMore()" [disabled]="loading()">{{ loading() ? 'लोड हो रहा है…' : 'और अनुरोध देखें' }}</button>
  </div>
  }
  <nav style="position: relative; display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #e3e1da; padding-bottom: 8px">
    <a class="tab" routerLink="/home"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab on" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
  <button (click)="toggleMenu()" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button><div style="{{ menuStyle() }}"><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a></div>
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
    .more { align-self: center; border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 12px; padding: 10px 18px; font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
    .more:disabled { opacity: 0.6; cursor: default; }
    .skel { height: 96px; background: #f1efe9; border: none; }
    .empty { text-align: center; padding: 40px 12px; }
    .copy { display: inline-flex; border: none; background: none; color: #5f6670; padding: 2px; cursor: pointer; line-height: 0; }
    .copy.done { color: #2d5a3d; }
`],
})
export class MyRequestsListComponent implements OnInit {
  // Requests from the API, newest first. Empty until the list loads.
  readonly saved = signal<SavedRequest[]>([]);
  // Where the next page starts; null when every page is loaded
  readonly nextCursor = signal<string | null>(null);
  // True while a page is being fetched (stops double taps on Load more)
  readonly loading = signal(false);
  // True once the first page has come back (success or failure), so the empty state can show
  readonly loaded = signal(false);
  // The ID just copied, shown as "कॉपी हुआ" for a moment
  readonly copied = signal<string | null>(null);
  // Profile menu open or closed
  readonly menuOpen = signal(false);
  readonly menuStyle = computed(() =>
    this.menuOpen() ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : 'display: none',
  );

  ngOnInit(): void {
    this.fetchPage(undefined, true);
  }

  // Adds the next page under the items already shown
  loadMore(): void {
    const cursor = this.nextCursor();
    if (!cursor || this.loading()) {
      return;
    }
    this.fetchPage(cursor, false);
  }

  private fetchPage(cursor: string | undefined, first: boolean): void {
    this.loading.set(true);
    listRequests(cursor)
      .then((page) => {
        this.saved.update((list) => (first ? page.items : [...list, ...page.items]));
        this.nextCursor.set(page.nextCursor);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        this.loading.set(false);
        this.loaded.set(true);
      });
  }

  // Copies the request ID. The card is a link, so the click must not open the card too.
  copyId(id: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    navigator.clipboard
      ?.writeText(id)
      .then(() => {
        this.copied.set(id);
        setTimeout(() => this.copied.set(null), 1500);
      })
      .catch((err) => console.error(err));
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}
