import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { provideTestDefaults } from '../../../testing/test-providers';
import { RouteFocusDirective } from './route-focus.directive';

@Component({ template: '<input />' })
class PageStub {}

@Component({
  imports: [RouterOutlet, RouteFocusDirective],
  template: `<main
    appRouteFocus
    tabindex="-1">
    <router-outlet />
  </main>`,
})
class LayoutStub {}

describe('RouteFocusDirective', () => {
  let harness: RouterTestingHarness;

  const main = () => harness.routeNativeElement!.querySelector('main')!;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideTestDefaults(),
        provideRouter([
          {
            path: 'a',
            component: LayoutStub,
            children: [
              { path: 'one', component: PageStub },
              { path: 'two', component: PageStub },
            ],
          },
          { path: 'b', component: LayoutStub, children: [{ path: 'one', component: PageStub }] },
        ]),
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('leaves the focus alone on the initial load', async () => {
    await harness.navigateByUrl('/a/one');

    expect(document.activeElement).not.toBe(main());
  });

  it('focuses the main content after a page change', async () => {
    await harness.navigateByUrl('/a/one');
    await harness.navigateByUrl('/a/two');

    expect(document.activeElement).toBe(main());
  });

  it('focuses the main content of the new layout when the layout changes', async () => {
    await harness.navigateByUrl('/a/one');
    await harness.navigateByUrl('/b/one');

    expect(document.activeElement).toBe(main());
  });

  it('keeps the focus in the field when only the query params change', async () => {
    await harness.navigateByUrl('/a/one');
    await harness.navigateByUrl('/a/two');
    const input = main().querySelector('input')!;
    input.focus();

    await harness.navigateByUrl('/a/two?search=jo');

    expect(document.activeElement).toBe(input);
  });
});
