// Root component: a 390x844 phone frame in the middle of the page, like the prototype's viewer.
// The screens draw their own header and bottom bar, so the app has no header of its own.
import { Component, HostListener, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly frameStyle = signal('');

  ngOnInit(): void {
    this.fit();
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
