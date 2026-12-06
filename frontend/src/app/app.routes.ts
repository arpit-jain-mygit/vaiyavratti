// The three tabs. Phase 1 pages are placeholders until they are built.
import { Routes } from '@angular/router';
import { Placeholder } from './pages/placeholder';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Placeholder, data: { heading: 'होम' } },
  { path: 'sadhus', component: Placeholder, data: { heading: 'साधु' } },
  { path: 'requests', component: Placeholder, data: { heading: 'अनुरोध' } },
  { path: '**', redirectTo: 'home' },
];
