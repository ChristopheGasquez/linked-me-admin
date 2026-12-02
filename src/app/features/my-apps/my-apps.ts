import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCard, MatCardContent } from '@angular/material/card';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter, interval } from 'rxjs';
import { AppConfigService } from '../../core/services/app-config.service';
import { AuthService } from '../../core/services/auth.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-my-apps',
  imports: [TranslocoDirective, EmptyState, MatCard, MatCardContent],
  styleUrl: './my-apps.scss',
  template: `
    <ng-container *transloco="let t">
      <div class="my-apps">
        <h1 class="my-apps__title">{{ t('common.title.apps') }}</h1>
        @if (showPlanning()) {
          <div class="my-apps__list">
            <a
              class="app-card"
              [href]="planningUrl">
              <mat-card appearance="outlined">
                <div
                  class="app-card__screens"
                  (mouseenter)="paused.set(true)"
                  (mouseleave)="paused.set(false)">
                  @for (screen of planningScreens; track screen; let i = $index) {
                    <img
                      [src]="screen"
                      alt=""
                      [class.active]="i === slide()" />
                  }
                </div>
                <mat-card-content class="app-card__content">
                  <h2 class="app-card__title">{{ t('apps.planning.title') }}</h2>
                  <p class="app-card__description">
                    {{ t('apps.planning.description') }}
                  </p>
                </mat-card-content>
              </mat-card>
            </a>
          </div>
        } @else {
          <app-empty-state
            icon="apps"
            titleKey="apps.empty.title"
            hintKey="apps.empty.hint" />
        }
      </div>
    </ng-container>
  `,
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
        takeUntilDestroyed(),
      )
      .subscribe(() => this.slide.update((i) => (i + 1) % this.planningScreens.length));
  }
}
