import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppConfigService } from '../../core/services/app-config.service';
import { AuthService } from '../../core/services/auth.service';
import { fr, provideTestDefaults, testUser } from '../../../testing/test-providers';
import { Dashboard } from './dashboard';

const PLANNING_URL = 'https://planning.gasquez.fr';

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(() => TestBed.configureTestingModule({ providers: provideTestDefaults() }));

  afterEach(() => vi.restoreAllMocks());

  async function render(permissions: string[], planningUrl = PLANNING_URL): Promise<HTMLElement> {
    vi.spyOn(TestBed.inject(AppConfigService), 'planningUrl', 'get').mockReturnValue(planningUrl);
    TestBed.inject(AuthService).currentUser.set(testUser(permissions));
    fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  function expectEmptyState(element: HTMLElement): void {
    expect(element.querySelector('.app-card')).toBeNull();
    expect(element.querySelector('.empty-state__title')?.textContent?.trim()).toBe(
      fr.dashboard.empty.title,
    );
    expect(element.querySelector('.empty-state__hint')?.textContent?.trim()).toBe(
      fr.dashboard.empty.hint,
    );
  }

  it('shows the title', async () => {
    const element = await render([]);

    expect(element.querySelector('h1')?.textContent?.trim()).toBe(fr.common.title.dashboard);
  });

  it('links to the Planning app for a user with realm:planning', async () => {
    const element = await render(['realm:planning']);

    const card = element.querySelector<HTMLAnchorElement>('a.app-card');
    expect(card?.getAttribute('href')).toBe(PLANNING_URL);
    expect(card?.querySelector('.app-card__title')?.textContent?.trim()).toBe(
      fr.dashboard.apps.planning.title,
    );
    expect(card?.querySelector('.app-card__description')?.textContent?.trim()).toBe(
      fr.dashboard.apps.planning.description,
    );
    expect(element.querySelector('app-empty-state')).toBeNull();
  });

  describe('screenshots', () => {
    const activeScreen = (element: HTMLElement) =>
      element.querySelector('.app-card__screens img.active')?.getAttribute('src');

    beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }));

    afterEach(() => vi.useRealTimers());

    async function wait(ms: number): Promise<void> {
      await vi.advanceTimersByTimeAsync(ms);
      await fixture.whenStable();
    }

    it('shows the first screenshot', async () => {
      const element = await render(['realm:planning']);

      expect(element.querySelectorAll('.app-card__screens img')).toHaveLength(4);
      expect(activeScreen(element)).toBe('images/apps/planning-1.jpg');
    });

    it('moves to the next screenshot every 4 seconds and loops', async () => {
      const element = await render(['realm:planning']);

      await wait(4000);
      expect(activeScreen(element)).toBe('images/apps/planning-2.jpg');

      await wait(12000);
      expect(activeScreen(element)).toBe('images/apps/planning-1.jpg');
    });

    it('pauses while hovered', async () => {
      const element = await render(['realm:planning']);
      const screens = element.querySelector('.app-card__screens')!;

      screens.dispatchEvent(new MouseEvent('mouseenter'));
      await wait(8000);
      expect(activeScreen(element)).toBe('images/apps/planning-1.jpg');

      screens.dispatchEvent(new MouseEvent('mouseleave'));
      await wait(4000);
      expect(activeScreen(element)).toBe('images/apps/planning-2.jpg');
    });

    it('does not autoplay when reduced motion is requested', async () => {
      vi.mocked(window.matchMedia).mockReturnValueOnce({ matches: true } as MediaQueryList);
      const element = await render(['realm:planning']);

      await wait(8000);
      expect(activeScreen(element)).toBe('images/apps/planning-1.jpg');
    });
  });

  it('shows the empty state without realm:planning', async () => {
    expectEmptyState(await render(['realm:admin']));
  });

  it('shows the empty state when no Planning URL is configured', async () => {
    expectEmptyState(await render(['realm:planning'], ''));
  });
});
