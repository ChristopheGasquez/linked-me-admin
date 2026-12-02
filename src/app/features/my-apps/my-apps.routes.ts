import { Routes } from '@angular/router';

export const myAppsRoutes: Routes = [
  {
    path: '',
    title: 'common.title.apps',
    loadComponent: () => import('./pages/my-apps/my-apps').then((m) => m.MyApps),
  },
];
