import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppConfigService } from '../../../../core/services/app-config.service';
import { AuthService } from '../../../../core/services/auth.service';
import { fr, provideTestDefaults, testUser } from '../../../../../testing/test-providers';
import { MyApps } from './my-apps';

const PLANNING_URL = 'https://planning.gasquez.fr';
const MOTDIT_URL = 'https://motdit.gasquez.fr';

describe('MyApps', () => {
  let fixture: ComponentFixture<MyApps>;

  beforeEach(() => TestBed.configureTestingModule({ providers: provideTestDefaults() }));

  afterEach(() => vi.restoreAllMocks());

  async function render(
    permissions: string[],
    { planningUrl = PLANNING_URL, motditUrl = MOTDIT_URL } = {},
  ): Promise<HTMLElement> {
    const config = TestBed.inject(AppConfigService);
    vi.spyOn(config, 'planningUrl', 'get').mockReturnValue(planningUrl);
    vi.spyOn(config, 'motditUrl', 'get').mockReturnValue(motditUrl);
    TestBed.inject(AuthService).currentUser.set(testUser(permissions));
    fixture = TestBed.createComponent(MyApps);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  function expectEmptyState(element: HTMLElement): void {
    expect(element.querySelector('.app-card')).toBeNull();
    expect(element.querySelector('.empty-state__title')?.textContent?.trim()).toBe(
      fr.apps.empty.title,
    );
    expect(element.querySelector('.empty-state__hint')?.textContent?.trim()).toBe(
      fr.apps.empty.hint,
    );
  }

  const cardTitles = (element: HTMLElement) =>
    [...element.querySelectorAll('.app-card__title')].map((title) => title.textContent?.trim());

  it('shows the title', async () => {
    const element = await render([]);

    expect(element.querySelector('h1')?.textContent?.trim()).toBe(fr.common.title.apps);
  });

  it('links to the Planning app for a user with realm:planning', async () => {
    const element = await render(['realm:planning']);

    const cards = element.querySelectorAll<HTMLAnchorElement>('a.app-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].getAttribute('href')).toBe(PLANNING_URL);
    expect(cards[0].querySelector('.app-card__title')?.textContent?.trim()).toBe(
      fr.apps.planning.title,
    );
    expect(cards[0].querySelector('.app-card__description')?.textContent?.trim()).toBe(
      fr.apps.planning.description,
    );
    expect(element.querySelector('app-empty-state')).toBeNull();
  });

  it('links to the Mot Dit app for a user with realm:motdit', async () => {
    const element = await render(['realm:motdit']);

    const cards = element.querySelectorAll<HTMLAnchorElement>('a.app-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].getAttribute('href')).toBe(MOTDIT_URL);
    expect(cards[0].querySelector('.app-card__title')?.textContent?.trim()).toBe(
      fr.apps.motdit.title,
    );
    expect(cards[0].querySelector('.app-card__description')?.textContent?.trim()).toBe(
      fr.apps.motdit.description,
    );
  });

  it('shows both cards, Planning first, for a user with both realms', async () => {
    const element = await render(['realm:planning', 'realm:motdit']);

    expect(cardTitles(element)).toEqual([fr.apps.planning.title, fr.apps.motdit.title]);
  });

  it('hides a card whose URL is not configured', async () => {
    const element = await render(['realm:planning', 'realm:motdit'], { planningUrl: '' });

    expect(cardTitles(element)).toEqual([fr.apps.motdit.title]);
  });

  describe('screenshots', () => {
    const activeScreens = (element: HTMLElement) =>
      [...element.querySelectorAll('.app-card__screens img.active')].map((img) =>
        img.getAttribute('src'),
      );

    beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }));

    afterEach(() => vi.useRealTimers());

    async function wait(ms: number): Promise<void> {
      await vi.advanceTimersByTimeAsync(ms);
      await fixture.whenStable();
    }

    it('shows the first screenshot of each card', async () => {
      const element = await render(['realm:planning', 'realm:motdit']);

      const [planning, motdit] = element.querySelectorAll('.app-card__screens');
      expect(planning.querySelectorAll('img')).toHaveLength(4);
      expect(motdit.querySelectorAll('img')).toHaveLength(4);
      expect(activeScreens(element)).toEqual([
        'images/apps/planning-1.jpg',
        'images/apps/motdit-1.jpg',
      ]);
    });

    it('moves to the next screenshot every 4 seconds and loops', async () => {
      const element = await render(['realm:planning', 'realm:motdit']);

      await wait(4000);
      expect(activeScreens(element)).toEqual([
        'images/apps/planning-2.jpg',
        'images/apps/motdit-2.jpg',
      ]);

      await wait(12000);
      expect(activeScreens(element)).toEqual([
        'images/apps/planning-1.jpg',
        'images/apps/motdit-1.jpg',
      ]);
    });

    it('pauses while hovered', async () => {
      const element = await render(['realm:planning']);
      const screens = element.querySelector('.app-card__screens')!;

      screens.dispatchEvent(new MouseEvent('mouseenter'));
      await wait(8000);
      expect(activeScreens(element)).toEqual(['images/apps/planning-1.jpg']);

      screens.dispatchEvent(new MouseEvent('mouseleave'));
      await wait(4000);
      expect(activeScreens(element)).toEqual(['images/apps/planning-2.jpg']);
    });

    it('does not autoplay when reduced motion is requested', async () => {
      vi.mocked(window.matchMedia).mockReturnValueOnce({ matches: true } as MediaQueryList);
      const element = await render(['realm:planning']);

      await wait(8000);
      expect(activeScreens(element)).toEqual(['images/apps/planning-1.jpg']);
    });
  });

  it('shows the empty state without any app realm', async () => {
    expectEmptyState(await render(['realm:admin']));
  });

  it('shows the empty state when no app URL is configured', async () => {
    expectEmptyState(
      await render(['realm:planning', 'realm:motdit'], { planningUrl: '', motditUrl: '' }),
    );
  });
});
