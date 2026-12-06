// Root component: the app header, the three tabs, and the page that is showing
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  // Hindi app name, same as the prototype
  protected readonly title = 'वैयावृत्य';
}
