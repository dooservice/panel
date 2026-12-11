import { type Driver, type PopoverDOM, driver } from 'driver.js';
import type { Translations } from '@core/i18n/translations';
import { LOOK_AGAIN_EVERY, MASCOT, OPENS_WITHIN, WAIT_FOR_ELEMENT } from '../domain/constants';
import type { TourStep, TourWalkOptions } from '../domain/tour.model';

/** One walk through a screen's steps with driver.js, in the mascot's balloon. */
export class TourWalk {
  private readonly steps: TourStep[];
  private readonly tour: Driver;

  constructor(
    private readonly translations: Translations,
    private readonly options: TourWalkOptions,
  ) {
    this.steps = options.steps.filter(
      step => !step.anchor || step.open || step.click || document.querySelector(step.anchor) !== null,
    );
    this.tour = this.build();
  }

  start(): void {
    if (this.steps.length > 0) {
      this.tour.drive();
    }
  }

  destroy(): void {
    this.tour.destroy();
  }

  private build(): Driver {
    return driver({
      animate: true,
      smoothScroll: true,
      overlayColor: '#0b2a2e',
      overlayOpacity: 0.7,
      stagePadding: 8,
      disableActiveInteraction: true,
      stageRadius: 12,
      popoverClass: 'doo-tour',
      popoverOffset: 14,
      waitForElement: WAIT_FOR_ELEMENT,
      showProgress: true,
      progressText: this.text('progress', { step: '{{current}}', total: '{{total}}' }),
      nextBtnText: this.text('next'),
      prevBtnText: this.text('back'),
      doneBtnText: this.text('finish'),
      steps: this.steps.map(step => ({
        element: step.anchor,
        onHighlightStarted: () => this.press(step.click),
        onDeselected: () => this.closeAgain(step),
        popover: {
          title: this.text(`${this.options.namespace}.${step.id}.title`),
          description: this.describe(step.id),
          side: step.side ?? 'bottom',
          align: step.align ?? 'center',
        },
      })),
      onPopoverRender: popover => this.dress(popover),
      onNextClick: () => this.advance(1),
      onPrevClick: () => this.advance(-1),
      onDoneClick: () => this.stop(),
      onDestroyStarted: () => {
        this.tour.destroy();
        this.options.onDismiss();
      },
    });
  }

  private text(key: string, values?: Record<string, string>): string {
    return this.translations.translate(`tour:${key}`, values);
  }

  /** Press and click: menus open on the press, tabs on the click. */
  private press(selector: string | undefined): void {
    const control = selector ? document.querySelector(selector) : null;
    if (!(control instanceof HTMLElement)) {
      return;
    }
    const pointer = { bubbles: true, cancelable: true, composed: true, button: 0, isPrimary: true };
    control.dispatchEvent(new PointerEvent('pointerdown', pointer));
    control.dispatchEvent(new PointerEvent('pointerup', pointer));
    control.click();
  }

  private describe(id: string): string {
    const key = `tour:${this.options.namespace}.${id}`;
    const lead = this.translations.translate(`${key}.body`, { defaultValue: '' });
    const points: unknown = this.translations.translate(`${key}.points`, { returnObjects: true, defaultValue: [] });
    const items = Array.isArray(points) ? points as string[] : [];
    const list = items.length > 0 ? `<ul class="doo-points">${items.map(item => `<li>${item}</li>`).join('')}</ul>` : '';
    return `${lead ? `<p class="doo-lead">${lead}</p>` : ''}${list}`;
  }

  /** Opens first: Driver looks for the step's control before anyone can react to the move. */
  private advance(delta: number): void {
    const index = (this.tour.getActiveIndex() ?? 0) + delta;
    const step = this.steps[index];
    if (!step?.open) {
      this.tour.moveTo(index);
      return;
    }
    this.press(step.open);
    void this.waitFor(step.anchor, OPENS_WITHIN).then(() => this.tour.moveTo(index));
  }

  /** Only if still open: clicking Next already closes a menu, and pressing again would reopen it. */
  private closeAgain(step: TourStep): void {
    if (step.open && step.anchor && document.querySelector(step.anchor)) {
      this.press(step.open);
    }
  }

  private waitFor(anchor: string | undefined, budget: number): Promise<void> {
    if (!anchor) {
      return Promise.resolve();
    }
    return new Promise(resolve => {
      const started = Date.now();
      const timer = window.setInterval(() => {
        if (document.querySelector(anchor) || Date.now() - started > budget) {
          window.clearInterval(timer);
          resolve();
        }
      }, LOOK_AGAIN_EVERY);
    });
  }

  private stop(): void {
    this.options.onFinish();
    this.tour.destroy();
  }

  /** Removed first: Driver reuses the popover between steps. */
  private dress(popover: PopoverDOM): void {
    popover.wrapper.querySelectorAll('.doo-mascot, .doo-stop').forEach(node => node.remove());

    const mascot = document.createElement('div');
    mascot.className = 'doo-mascot doo-arrives';
    mascot.innerHTML = MASCOT;
    popover.wrapper.prepend(mascot);

    const stop = document.createElement('button');
    stop.type = 'button';
    stop.className = 'doo-stop';
    stop.textContent = this.text('stop');
    stop.addEventListener('click', () => this.stop());
    popover.footer.prepend(stop);

    popover.closeButton.title = this.text('hide');
  }
}
