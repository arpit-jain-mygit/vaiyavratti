// Root component: a 390x844 phone frame in the middle of the page, like the prototype's viewer.
// The screens draw their own header and bottom bar, so the app has no header of its own.
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SESSION_EXPIRED_EVENT } from './auth/auth-store';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly router = inject(Router);
  protected readonly frameStyle = signal('');

  ngOnInit(): void {
    this.fit();
  }

  // The server no longer accepts this sign-in: ask for it again and say why
  @HostListener(`window:${SESSION_EXPIRED_EVENT}`)
  askToSignInAgain(): void {
    this.router.navigate(['/login'], { queryParams: { expired: 1 } });
  }

  @HostListener('window:resize')
  fit(): void {
    // Scale the 390x844 frame down to fit small windows, never up
    const s = Math.min(window.innerWidth / 390, window.innerHeight / 844, 1);
    const left = Math.max(0, (window.innerWidth - 390 * s) / 2);
    const top = Math.max(0, (window.innerHeight - 844 * s) / 2);
    this.frameStyle.set(`transform: scale(${s}); left: ${left}px; top: ${top}px`);
  }
}
