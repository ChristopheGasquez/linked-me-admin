import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationCancel, provideRouter, Router } from '@angular/router';
import { filter } from 'rxjs';

import { App } from './app';

@Component({ template: '' })
class Page {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});

describe('App startup screen', () => {
  let loader: HTMLElement;

  function start(): Router {
    loader = document.createElement('div');
    loader.className = 'app-loader';
    document.body.append(loader);
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'page', component: Page },
          { path: 'denied', canActivate: [() => false], component: Page },
          {
            path: 'broken',
            canActivate: [
              () => {
                throw new Error('broken');
              },
            ],
            component: Page,
          },
          {
            path: 'redirect',
            canActivate: [() => inject(Router).parseUrl('/page')],
            component: Page,
          },
        ]),
      ],
    });
    TestBed.createComponent(App);
    return TestBed.inject(Router);
  }

  afterEach(() => loader.remove());

  it('goes once the first page shows', async () => {
    await start().navigateByUrl('/page');

    expect(loader.isConnected).toBe(false);
  });

  it('goes when the first navigation is refused', async () => {
    await start().navigateByUrl('/denied');

    expect(loader.isConnected).toBe(false);
  });

  it('goes when the first navigation fails', async () => {
    await expect(start().navigateByUrl('/broken')).rejects.toThrow('broken');

    expect(loader.isConnected).toBe(false);
  });

  it('stays during a redirect, until the page it leads to', async () => {
    const router = start();
    const atRedirect: boolean[] = [];
    router.events
      .pipe(filter((e) => e instanceof NavigationCancel))
      .subscribe(() => atRedirect.push(loader.isConnected));

    await router.navigateByUrl('/redirect');

    expect(atRedirect).toEqual([true]);
    expect(router.url).toBe('/page');
    expect(loader.isConnected).toBe(false);
  });
});
