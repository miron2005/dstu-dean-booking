const HEADER_OFFSET = 140;
const CLICK_LOCK_MS = 1000;
const FLASH_MS = 1300;

export class SectionNav {
  active: string;
  private lockUntil = 0;

  constructor(private readonly ids: string[]) {
    this.active = ids[0];
  }

  go(event: Event, id: string): void {
    event.preventDefault();
    this.goTo(id);
  }

  goTo(id: string): void {
    this.active = id;
    this.lockUntil = Date.now() + CLICK_LOCK_MS;

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const element = document.getElementById(id);

    if (!element) {
      return;
    }

    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.flash(element);
  }

  update(): void {
    if (Date.now() < this.lockUntil) {
      return;
    }

    const root = document.documentElement;
    const canScroll = root.scrollHeight > window.innerHeight + 4;
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 4;

    if (canScroll && atBottom) {
      this.active = this.ids[this.ids.length - 1];
      return;
    }

    let current = this.ids[0];

    for (const id of this.ids) {
      const element = id === 'top' ? null : document.getElementById(id);

      if (element && element.getBoundingClientRect().top <= HEADER_OFFSET) {
        current = id;
      }
    }

    this.active = current;
  }

  private flash(element: HTMLElement): void {
    element.classList.remove('section-flash');
    void element.offsetWidth;
    element.classList.add('section-flash');

    setTimeout(() => element.classList.remove('section-flash'), FLASH_MS);
  }
}
