import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCard, MatCardContent } from '@angular/material/card';
import { TranslocoDirective } from '@jsverse/transloco';
import { interval } from 'rxjs';
import { filter, tap } from 'rxjs/operators';

import { AppConfigService } from '../../../../core/services/app-config.service';
import { AuthService } from '../../../../core/services/auth.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

interface AppCard {
  id: string;
  url: string;
  realm: string;
  screens: string[];
}

const screens = (id: string) => [1, 2, 3, 4].map((n) => `images/apps/${id}-${n}.jpg`);

@Component({
  selector: 'app-my-apps',
  imports: [TranslocoDirective, EmptyState, MatCard, MatCardContent],
  templateUrl: './my-apps.html',
  styleUrl: './my-apps.scss',
})
export class MyApps {
  #authService = inject(AuthService);
  #config = inject(AppConfigService);

  readonly #cards: AppCard[] = [
    {
      id: 'planning',
      url: this.#config.planningUrl,
      realm: 'realm:planning',
      screens: screens('planning'),
    },
    {
      id: 'motdit',
      url: this.#config.motditUrl,
      realm: 'realm:motdit',
      screens: screens('motdit'),
    },
  ];

  readonly tick = signal(0);
  readonly paused = signal(false);

  readonly cards = computed(() => {
    const permissions = this.#authService.currentUser()?.permissions ?? [];
    return this.#cards.filter((card) => !!card.url && permissions.includes(card.realm));
  });

  constructor() {
    // No autoplay when the user asked the system to reduce motion
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    interval(4000)
      .pipe(
        filter(() => !this.paused()),
        tap(() => this.tick.update((i) => i + 1)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }
}
