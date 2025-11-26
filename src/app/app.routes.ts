// import { Routes } from '@angular/router';

// export const routes: Routes = [];

import { Routes } from '@angular/router';
import { App } from './app';
import { PrivacyPolicyFullComponent } from './privacy-policy-full/privacy-policy-full.component';

export const routes: Routes = [
  { path: '', component: App },
  { path: 'privacy-policy', component: PrivacyPolicyFullComponent },
  { path: '**', redirectTo: '' }
];