// Shared placeholder for Phase 1 pages that are not built yet
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-placeholder',
  template: `<h2>{{ heading }}</h2><p>यह पेज जल्द आएगा।</p>`,
})
export class Placeholder {
  @Input({ required: true }) heading = '';
}
