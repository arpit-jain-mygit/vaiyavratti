// Hand-written (not generated): the Aushadhi admin screen. Lists every medicine request
// and lets the admin move each one through the stages. Only admins reach it (see aushadhi-role.guard.ts).
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RequestStatus, SavedRequest, listRequests, updateRequestStatus } from './request-store';

// The stages an admin can set, with the label and colours the tracking page uses
const STAGES: { key: RequestStatus; label: string; bg: string; fg: string }[] = [
  { key: 'review', label: 'जाँच', bg: '#f7eedb', fg: '#a8741c' },
  { key: 'arranged', label: 'व्यवस्था हो गई', bg: '#e4eee6', fg: '#2d5a3d' },
  { key: 'delivered', label: 'पहुँचाया और दर्ज', bg: '#e4eee6', fg: '#2d5a3d' },
];

// Shown when an update is refused or fails
const MSG = {
  failed: 'स्थिति नहीं बदली जा सकी। कुछ देर बाद फिर कोशिश करें।',
  notAllowed: 'यह बदलाव आपकी भूमिका से नहीं हो सकता।',
  signIn: 'कृपया फिर से लॉगिन करें।',
};

@Component({
  selector: 'app-aushadhi-admin',
  imports: [RouterLink],
  template: `
<div style="width: 390px; min-height: 844px; box-sizing: border-box; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center"><a routerLink="/home" style="color: #fff; font-size: 15px; font-weight: 600">← होम</a><span>औषधि अनुरोध</span></header>
  <main style="flex: 1; padding: 14px 16px 0; display: flex; flex-direction: column; gap: 10px">
    <div class="filters">
      @for (f of filters; track f.key) {
      <button class="chip-btn" [class.on]="filter() === f.key" (click)="setFilter(f.key)">{{ f.label }} <span class="count">{{ countFor(f.key) }}</span></button>
      }
    </div>

    @if (message()) {
    <p class="notice" role="status">{{ message() }}</p>
    }

    @if (!loaded()) {
    <div class="card skel"></div>
    <div class="card skel"></div>
    }
    @if (loaded() && visible().length === 0) {
    <div class="empty">
      <div style="font-size: 16px; font-weight: 700">इस श्रेणी में कोई अनुरोध नहीं है</div>
    </div>
    }

    @for (r of visible(); track r.id) {
    <article class="card">
      <div style="display: flex; justify-content: space-between; align-items: center">
        <span class="k">{{ r.id }}</span>
        <span class="chip" [style.background]="stageOf(r).bg" [style.color]="stageOf(r).fg">{{ stageOf(r).label }}</span>
      </div>
      <div style="font-size: 16px; font-weight: 700; margin-top: 6px">{{ r.sadhu }}</div>
      <div style="font-size: 14px; margin-top: 2px">{{ r.med }}</div>
      <div class="k" style="margin-top: 6px">{{ r.place || 'स्थान नहीं लिखा' }} · {{ r.name || 'अनाम' }} · {{ r.sent }}</div>

      <div class="stages">
        @for (s of stages; track s.key) {
        <button class="stage" [class.on]="r.status === s.key" [disabled]="busyId() === r.id" (click)="setStatus(r, s.key)">{{ s.label }}</button>
        }
      </div>
    </article>
    }
  </main>

  @if (nextCursor()) {
  <div style="padding: 10px 16px 16px; display: flex; justify-content: center">
    <button class="more" (click)="loadMore()" [disabled]="loading()">{{ loading() ? 'लोड हो रहा है…' : 'और अनुरोध देखें' }}</button>
  </div>
  }
</div>
`,
  styles: [`
    body { margin: 0; }
    a { color: inherit; text-decoration: none; }
    .filters { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip-btn { border: 1px solid #cfccc2; background: #fff; color: #5f6670; border-radius: 999px; padding: 6px 10px; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .chip-btn.on { background: #2d5a3d; border-color: #2d5a3d; color: #fff; }
    .count { font-weight: 700; margin-left: 2px; }
    .card { display: block; border: 1px solid #e3e1da; border-radius: 14px; padding: 12px 14px; background: #fff; color: #1d2b3a; }
    .k { font-size: 12px; color: #5f6670; font-weight: 600; }
    .chip { display: inline-block; border-radius: 8px; padding: 4px 8px; font-size: 12px; font-weight: 700; }
    .stages { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
    .stage { border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 8px; padding: 6px 10px; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
    .stage.on { background: #2d5a3d; color: #fff; }
    .stage:disabled { opacity: 0.6; cursor: default; }
    .notice { font-size: 14px; background: #f6e3e1; color: #9b2c22; border-radius: 10px; padding: 10px 12px; margin: 0; }
    .more { border: 1px solid #2d5a3d; background: #fff; color: #2d5a3d; border-radius: 12px; padding: 10px 18px; font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
    .more:disabled { opacity: 0.6; cursor: default; }
    .skel { height: 120px; background: #f1efe9; border: none; }
    .empty { text-align: center; padding: 40px 12px; }
`],
})
export class AushadhiAdminComponent implements OnInit {
  readonly stages = STAGES;
  // Every request loaded so far, newest first
  readonly all = signal<SavedRequest[]>([]);
  // Which filter chip is on: "all" or one stage
  readonly filter = signal<'all' | RequestStatus>('all');
  readonly filters: { key: 'all' | RequestStatus; label: string }[] = [
    { key: 'all', label: 'सभी' },
    ...STAGES.map((s) => ({ key: s.key, label: s.label })),
  ];
  readonly visible = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.all() : this.all().filter((r) => r.status === f);
  });
  readonly nextCursor = signal<string | null>(null);
  readonly loading = signal(false);
  readonly loaded = signal(false);
  // The request whose status is being saved, so its buttons wait
  readonly busyId = signal<string | null>(null);
  readonly message = signal('');

  ngOnInit(): void {
    this.fetchPage(undefined, true);
  }

  loadMore(): void {
    const cursor = this.nextCursor();
    if (!cursor || this.loading()) return;
    this.fetchPage(cursor, false);
  }

  setFilter(key: 'all' | RequestStatus): void {
    this.filter.set(key);
  }

  countFor(key: 'all' | RequestStatus): number {
    return key === 'all' ? this.all().length : this.all().filter((r) => r.status === key).length;
  }

  stageOf(r: SavedRequest) {
    return STAGES.find((s) => s.key === r.status) ?? STAGES[0];
  }

  // Saves the new stage. The list shows it at once and goes back if the server refuses.
  async setStatus(r: SavedRequest, status: RequestStatus): Promise<void> {
    if (r.status === status || this.busyId()) return;
    const before = r.status;
    this.busyId.set(r.id);
    this.message.set('');
    this.patchLocal(r.id, status);
    try {
      await updateRequestStatus(r.id, status);
    } catch (err) {
      this.patchLocal(r.id, before);
      this.message.set(this.messageFor(err));
    } finally {
      this.busyId.set(null);
    }
  }

  private messageFor(err: unknown): string {
    const text = err instanceof Error ? err.message : '';
    if (text.includes('401')) return MSG.signIn;
    if (text.includes('403')) return MSG.notAllowed;
    return MSG.failed;
  }

  private patchLocal(id: string, status: RequestStatus): void {
    this.all.update((list) => list.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  private fetchPage(cursor: string | undefined, first: boolean): void {
    this.loading.set(true);
    listRequests(cursor, 'all')
      .then((page) => {
        this.all.update((list) => (first ? page.items : [...list, ...page.items]));
        this.nextCursor.set(page.nextCursor);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        this.loading.set(false);
        this.loaded.set(true);
      });
  }
}
