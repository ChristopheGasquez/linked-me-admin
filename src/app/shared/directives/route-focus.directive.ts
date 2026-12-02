import { Directive, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, UrlTree } from '@angular/router';
import { filter, tap } from 'rxjs';

// Moves focus to the host on page change, as a full page load would. Skipped on the
// initial load and when only query params change (list filters typed in a field).
@Directive({
  selector: '[appRouteFocus]',
})
export class RouteFocusDirective {
  #router = inject(Router);
  #host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    this.#router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        filter(() => this.#isPageChange()),
        tap(() => this.#host.nativeElement.focus()),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  #isPageChange(): boolean {
    const navigation = this.#router.lastSuccessfulNavigation();
    const previous = navigation?.previousNavigation?.finalUrl;
    const current = navigation?.finalUrl;
    return !!previous && !!current && this.#path(previous) !== this.#path(current);
  }

  #path(url: UrlTree): string {
    return new UrlTree(url.root).toString();
  }
}
