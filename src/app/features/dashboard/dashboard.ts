import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCard, MatCardContent } from '@angular/material/card';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter, interval } from 'rxjs';
import { AppConfigService } from '../../core/services/app-config.service';
import { AuthService } from '../../core/services/auth.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-dashboard',
  imports: [TranslocoDirective, EmptyState, MatCard, MatCardContent],
  styleUrl: './dashboard.scss',
  template: `
    <ng-container *transloco="let t">
      <div class="dashboard">
        <h1 class="dashboard__title">{{ t('common.title.dashboard') }}</h1>
        @if (showPlanning()) {
          <div class="dashboard__apps">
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
                  <h2 class="app-card__title">{{ t('dashboard.apps.planning.title') }}</h2>
                  <p class="app-card__description">
                    {{ t('dashboard.apps.planning.description') }}
                  </p>
                </mat-card-content>
              </mat-card>
            </a>
          </div>
        } @else {
          <app-empty-state
            icon="apps"
            titleKey="dashboard.empty.title"
            hintKey="dashboard.empty.hint" />
        }
      </div>
    </ng-container>
  `,
})
export class Dashboard {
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
