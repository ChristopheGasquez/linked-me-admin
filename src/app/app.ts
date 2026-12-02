import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  NavigationCancel,
  NavigationCancellationCode,
  NavigationEnd,
  NavigationError,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, take, tap } from 'rxjs';

import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly theme = inject(ThemeService);

  constructor() {
    const loader = inject(DOCUMENT).querySelector('.app-loader');
    // Stays until the first page, session check (guards) included; a redirect (signed out → login) is not the end
    inject(Router)
      .events.pipe(
        filter(
          (e) =>
            e instanceof NavigationEnd ||
            e instanceof NavigationError ||
            (e instanceof NavigationCancel && e.code !== NavigationCancellationCode.Redirect),
        ),
        take(1),
        tap(() => loader?.remove()),
      )
      .subscribe();
  }
}
