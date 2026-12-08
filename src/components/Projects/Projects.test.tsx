import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Projects from './Projects';

type MatchMediaListener = (e: MediaQueryListEvent) => void;

function setupMatchMedia(initialMobile: boolean) {
  let isMobile = initialMobile;
  const mobileListeners = new Set<MatchMediaListener>();

  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    const isMaxWidthQuery = query === '(max-width: 768px)';
    return {
      get matches() {
        return isMaxWidthQuery ? isMobile : false;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: (_event: string, cb: MatchMediaListener) => {
        if (isMaxWidthQuery) mobileListeners.add(cb);
      },
      removeEventListener: (_event: string, cb: MatchMediaListener) => {
        if (isMaxWidthQuery) mobileListeners.delete(cb);
      },
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList;
  });

  return {
    setMobile(nextMobile: boolean) {
      isMobile = nextMobile;
      mobileListeners.forEach((cb) =>
        cb({ matches: nextMobile, media: '(max-width: 768px)' } as MediaQueryListEvent),
      );
    },
  };
}

describe('Projects', () => {
  const originalMatchMedia = window.matchMedia;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalOpen = window.open;
  const originalHash = window.location.hash;

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      fillStyle: '',
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      setTransform: vi.fn(),
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    window.open = vi.fn();
    window.location.hash = '';
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.open = originalOpen;
    window.location.hash = originalHash;
    vi.restoreAllMocks();
  });

  it('renders 3 labeled rows and all 10 approved works on desktop', () => {
    setupMatchMedia(false);
    const { container } = render(<Projects />);

    const rows = container.querySelectorAll('.cards-row');
    expect(rows).toHaveLength(3);

    const rowLabels = Array.from(container.querySelectorAll('.cards-row-label')).map((el) =>
      el.textContent?.trim(),
    );
    expect(rowLabels).toEqual([
      '01Mobile Suite',
      '02Freelance',
      '03Projects',
    ]);

    const cards = container.querySelectorAll('.showcase-card');
    expect(cards).toHaveLength(10);

    const expectedTitles = [
      'LifeTrack AI',
      'نور · Noor',
      'Minimalist: Reader',
      'Muslim Hub',
      '4G Phone Store',
      'Systemy',
      'NAVA',
      'AstroV',
      'Optiscan AI',
      'AG (Autonomous Agent)',
    ];

    expectedTitles.forEach((title) => {
      expect(screen.getByText(title)).toBeInTheDocument();
    });

    // Preserves #grid-canvas and W O R K projected letters
    expect(container.querySelector('#grid-canvas')).toBeInTheDocument();
    expect(container.querySelectorAll('.letter-3d')).toHaveLength(48);
  });

  it('shows context-aware CustomCursor CTA labels and handles internal vs external clicks', () => {
    setupMatchMedia(false);
    render(<Projects />);

    const liveStoreCard = screen.getByRole('button', { name: /4G Phone Store/i });
    fireEvent.mouseEnter(liveStoreCard, { clientX: 200, clientY: 200 });
    expect(screen.getByText('Visit live site ↗')).toBeInTheDocument();
    fireEvent.click(liveStoreCard);
    expect(window.open).toHaveBeenCalledWith(
      'https://www.4g-phone.com',
      '_blank',
      'noopener,noreferrer',
    );

    const caseStudyCard = screen.getByRole('button', { name: /Minimalist: Reader/i });
    fireEvent.mouseEnter(caseStudyCard, { clientX: 240, clientY: 200 });
    expect(screen.getByText('Read case study ↗')).toBeInTheDocument();

    const internalCard = screen.getByRole('button', { name: /AstroV/i });
    fireEvent.mouseEnter(internalCard, { clientX: 280, clientY: 200 });
    expect(screen.getByText('View project →')).toBeInTheDocument();
    fireEvent.click(internalCard);
    expect(window.location.hash).toBe('#/astrov');
  });

  it('renders 3 labeled groups and 10 cards in reduced-motion and mobile modes', () => {
    setupMatchMedia(false);
    const { container, unmount } = render(<Projects reducedMotion />);

    expect(container.querySelectorAll('.static-group')).toHaveLength(3);
    expect(container.querySelectorAll('.static-card')).toHaveLength(10);
    unmount();

    setupMatchMedia(true);
    const mobileRender = render(<Projects />);
    expect(mobileRender.container.querySelectorAll('.mobile-group')).toHaveLength(3);
    expect(mobileRender.container.querySelectorAll('.mobile-card')).toHaveLength(10);
  });

  it('switches cleanly between desktop and mobile on viewport resize without throwing', () => {
    const mm = setupMatchMedia(false);
    const { container } = render(<Projects />);

    expect(container.querySelector('.showcase-work')).toBeInTheDocument();
    expect(container.querySelectorAll('.showcase-card')).toHaveLength(10);

    expect(() => {
      act(() => {
        mm.setMobile(true);
        window.dispatchEvent(new Event('resize'));
      });
    }).not.toThrow();

    expect(container.querySelector('.mobile-projects')).toBeInTheDocument();
    expect(container.querySelectorAll('.mobile-card')).toHaveLength(10);

    expect(() => {
      act(() => {
        mm.setMobile(false);
        window.dispatchEvent(new Event('resize'));
      });
    }).not.toThrow();

    expect(container.querySelector('.showcase-work')).toBeInTheDocument();
    expect(container.querySelectorAll('.showcase-card')).toHaveLength(10);
  });
});
