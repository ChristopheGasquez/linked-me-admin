import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCard, MatCardContent } from '@angular/material/card';
import { TranslocoDirective } from '@jsverse/transloco';
import { interval } from 'rxjs';
import { filter, tap } from 'rxjs/operators';

import { AppConfigService } from '../../../../core/services/app-config.service';
import { AuthService } from '../../../../core/services/auth.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-my-apps',
  imports: [TranslocoDirective, EmptyState, MatCard, MatCardContent],
  templateUrl: './my-apps.html',
  styleUrl: './my-apps.scss',
})
export class MyApps {
  #authService = inject(AuthService);
  #config = inject(AppConfigService);

  readonly planningScreens = [1, 2, 3, 4].map((n) => `images/apps/planning-${n}.jpg`);
  readonly planningUrl = this.#config.planningUrl;

  readonly slide = signal(0);
  readonly paused = signal(false);

  readonly showPlanning = computed(
    () =>
      !!this.planningUrl &&
      !!this.#authService.currentUser()?.permissions.includes('realm:planning'),
  );

  constructor() {
    // No autoplay when the user asked the system to reduce motion
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    interval(4000)
      .pipe(
        filter(() => !this.paused()),
        tap(() => this.slide.update((i) => (i + 1) % this.planningScreens.length)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }
}
