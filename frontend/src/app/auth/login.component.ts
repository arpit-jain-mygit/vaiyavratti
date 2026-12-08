// Hand-written: the login screen. Two steps: type your email, then type the 6-digit code from the email.
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { fetchRole, markSignedIn, requestCode, saveRole, verifyCode } from './auth-store';

// Messages shown to the user, by the API's answer
const MSG = {
  sent: 'कोड आपके ईमेल पर भेज दिया गया है।',
  badEmail: 'कृपया सही ईमेल लिखें।',
  wait: 'कृपया एक मिनट बाद फिर से कोड माँगें।',
  wrongCode: 'कोड सही नहीं है या उसकी समय सीमा खत्म हो गई है।',
  locked: 'बहुत बार गलत कोड डाला गया। नया कोड माँगें।',
  badCode: 'कृपया 6 अंकों का कोड लिखें।',
  network: 'इंटरनेट में दिक्कत है। कुछ देर बाद फिर कोशिश करें।',
  expired: 'आपका लॉगिन समाप्त हो गया है। फिर से लॉगिन करें। अगर आप अनुरोध भेज रहे थे, तो उसे दोबारा भेजें।',
  done: 'आपका ईमेल सत्यापित हो गया है।',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  template: `
<div class="screen">
  <header class="top">
    <a routerLink="/home" class="back">← होम</a>
    <span>लॉगिन</span>
  </header>

  <main class="body">
    <img class="logo" src="logo.png" alt="वैयावृत्ति" width="132" height="132">

    @if (step() === 'email') {
    <h1>अपना ईमेल लिखें</h1>
    <p class="hint">हम आपके ईमेल पर 6 अंकों का कोड भेजेंगे।</p>
    <label class="label" for="email">ईमेल</label>
    <input id="email" class="field" type="email" autocomplete="email" inputmode="email"
      placeholder="name@example.com" [value]="email()" (input)="onEmail($event)" (keyup.enter)="sendCode()">
    <button class="primary" type="button" (click)="sendCode()" [disabled]="busy()">
      {{ busy() ? 'भेजा जा रहा है…' : 'कोड भेजें' }}
    </button>
    } @else if (step() === 'code') {
    <h1>कोड डालें</h1>
    <p class="hint"><strong>{{ email() }}</strong> पर भेजा गया 6 अंकों का कोड लिखें।</p>
    <label class="label" for="code">कोड</label>
    <input id="code" class="field code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6"
      placeholder="000000" [value]="code()" (input)="onCode($event)" (keyup.enter)="checkCode()">
    <button class="primary" type="button" (click)="checkCode()" [disabled]="busy()">
      {{ busy() ? 'जाँच हो रही है…' : 'पुष्टि करें' }}
    </button>
    <button class="link" type="button" (click)="backToEmail()">ईमेल बदलें या कोड दोबारा माँगें</button>
    } @else {
    <h1>{{ doneMessage }}</h1>
    <p class="hint">लॉगिन अभी पूरा नहीं हुआ है। अगला चरण जल्द जुड़ेगा।</p>
    <a class="primary" routerLink="/home">होम पर जाएँ</a>
    }

    @if (message()) {
    <p class="notice" [class.error]="isError()" role="status">{{ message() }}</p>
    }
  </main>
</div>
`,
  styles: [`
    .screen { width: 390px; min-height: 844px; box-sizing: border-box; background: #fff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column; }
    .top { background: #2d5a3d; color: #fff; padding: 14px 16px; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
    .back { color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; }
    .body { padding: 28px 22px; display: flex; flex-direction: column; gap: 12px; }
    .logo { align-self: center; width: 132px; height: 132px; margin-top: 4px; }
    h1 { font-size: 22px; margin: 8px 0 0; }
    .hint { font-size: 14px; color: #5f6670; margin: 0; line-height: 1.5; }
    .label { font-size: 13px; font-weight: 700; margin-top: 6px; }
    .field { border: 1px solid #cfccc2; border-radius: 12px; padding: 12px 14px; font-size: 16px; font-family: inherit; }
    .field.code { letter-spacing: 8px; font-size: 22px; text-align: center; }
    .primary { border: none; background: #2d5a3d; color: #fff; border-radius: 12px; padding: 14px; font-family: inherit; font-size: 16px; font-weight: 700; text-align: center; text-decoration: none; cursor: pointer; margin-top: 8px; }
    .primary:disabled { opacity: 0.6; cursor: default; }
    .link { border: none; background: none; color: #2d5a3d; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; padding: 8px; }
    .notice { font-size: 14px; background: #e4eee6; color: #2d5a3d; border-radius: 10px; padding: 10px 12px; margin: 4px 0 0; }
    .notice.error { background: #f6e3e1; color: #9b2c22; }
  `],
})
export class LoginComponent {
  readonly step = signal<'email' | 'code' | 'done'>('email');
  readonly email = signal('');
  readonly code = signal('');
  readonly busy = signal(false);
  readonly message = signal('');
  readonly isError = signal(false);
  readonly doneMessage = MSG.done;

  readonly emailOk = computed(() => EMAIL_PATTERN.test(this.email().trim()));

  constructor() {
    // The app adds ?expired=1 when the server ended the sign-in
    if (inject(ActivatedRoute).snapshot.queryParamMap.has('expired')) this.show(MSG.expired, true);
  }

  onEmail(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
  }

  onCode(event: Event): void {
    // Keep digits only, so pasted text with spaces or dashes still works
    const digits = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6);
    this.code.set(digits);
    (event.target as HTMLInputElement).value = digits;
  }

  async sendCode(): Promise<void> {
    if (this.busy()) return;
    if (!this.emailOk()) {
      this.show(MSG.badEmail, true);
      return;
    }
    this.busy.set(true);
    try {
      const status = await requestCode(this.email().trim());
      if (status === 202) {
        this.step.set('code');
        this.show(MSG.sent, false);
      } else if (status === 429) {
        this.show(MSG.wait, true);
      } else if (status === 422) {
        this.show(MSG.badEmail, true);
      } else {
        this.show(MSG.network, true);
      }
    } catch {
      this.show(MSG.network, true);
    } finally {
      this.busy.set(false);
    }
  }

  async checkCode(): Promise<void> {
    if (this.busy()) return;
    if (!CODE_PATTERN.test(this.code())) {
      this.show(MSG.badCode, true);
      return;
    }
    this.busy.set(true);
    try {
      const { status, token } = await verifyCode(this.email().trim(), this.code());
      if (status === 200 && token) {
        markSignedIn(token);
        saveRole((await fetchRole(token)) ?? '');
        this.step.set('done');
        this.show('', false);
      } else if (status === 423) {
        this.show(MSG.locked, true);
      } else if (status === 401) {
        this.show(MSG.wrongCode, true);
      } else {
        this.show(MSG.network, true);
      }
    } catch {
      this.show(MSG.network, true);
    } finally {
      this.busy.set(false);
    }
  }

  backToEmail(): void {
    this.code.set('');
    this.step.set('email');
    this.show('', false);
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }
}
