import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactElement,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CustomCursor from "./CustomCursor";
import { useDeviceCapabilities } from "../../hooks/useDeviceCapabilities";
import { useScrollTriggerCleanup } from "../../hooks/useScrollTriggerCleanup";
import "./Projects.css";

gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: number;
  title: string;
  brief: string;
  image: string;
  fit?: "cover" | "contain";
  scrim?: boolean;
  link: string;
  metrics: string[];
}

interface ProjectGroup {
  id: string;
  number: string;
  label: string;
  items: Project[];
}

const projectGroups: ProjectGroup[] = [
  {
    id: "mobile-suite",
    number: "01",
    label: "Mobile Suite",
    items: [
      {
        id: 1,
        title: "LifeTrack AI",
        brief: "Offline-first Android health & habit-tracking app with an AI personal coach.",
        image: "/lifetrack-logo.svg",
        fit: "contain",
        scrim: false,
        link: "/lifetrack",
        metrics: ["Android app", "AI life coach", "Offline-first"],
      },
      {
        id: 2,
        title: "نور · Noor",
        brief: "Offline-first, ad-free Android Quran reader with colored Tajweed, audio recitations, and tafseer.",
        image: "/images/projects/noor.webp",
        link: "https://github.com/HassanAhmedshm/case-studies/tree/main/noor",
        metrics: ["Android app", "Colored Tajweed", "Offline-first"],
      },
      {
        id: 3,
        title: "Minimalist: Reader",
        brief: "Lightweight, ad-free Android document reader for PDF, Office suites, e-books, and code.",
        image: "/images/projects/minimalist-reader.webp",
        link: "https://github.com/HassanAhmedshm/case-studies/tree/main/minimalist-reader",
        metrics: ["Android app", "Multi-format", "Zero ads"],
      },
      {
        id: 4,
        title: "Muslim Hub",
        brief: "Offline-first Android Islamic companion with prayer times, Qiblah compass, Azkar, Hadith, and widgets.",
        image: "/images/projects/muslim-hub.webp",
        link: "https://github.com/HassanAhmedshm/case-studies/tree/main/muslim-hub",
        metrics: ["Android app", "Prayer times", "Widgets"],
      },
    ],
  },
  {
    id: "freelance",
    number: "02",
    label: "Freelance",
    items: [
      {
        id: 5,
        title: "4G Phone Store",
        brief: "Live online storefront and admin dashboard for an Egyptian phone store with WhatsApp ordering.",
        image: "/images/projects/4g-store.webp",
        link: "https://www.4g-phone.com",
        metrics: ["Live", "Storefront", "Admin"],
      },
      {
        id: 6,
        title: "Systemy",
        brief: "Offline-first, bilingual (Arabic & English) shop-management web app for small Egyptian shops.",
        image: "/images/projects/systemy.webp",
        link: "https://github.com/HassanAhmedshm/case-studies/tree/main/systemy",
        metrics: ["Pre-launch", "Web app", "Bilingual"],
      },
      {
        id: 7,
        title: "NAVA",
        brief: "Bilingual (Arabic & English) fashion storefront and owner admin dashboard.",
        image: "/images/projects/nava.webp",
        link: "https://github.com/HassanAhmedshm/case-studies/tree/main/nava",
        metrics: ["In development", "Storefront", "Bilingual"],
      },
    ],
  },
  {
    id: "projects",
    number: "03",
    label: "Projects",
    items: [
      {
        id: 8,
        title: "AstroV",
        brief: "Near-Earth asteroid tracking and impact simulation platform for NASA Space Apps 2025.",
        image: "/images/projects/astrov.webp",
        link: "/astrov",
        metrics: ["NASA Space Apps", "3D simulation", "Interactive"],
      },
      {
        id: 9,
        title: "Optiscan AI",
        brief: "Eye disease screening app detecting 4 conditions at 85% accuracy with photo guidance.",
        image: "/images/projects/optiscan.webp",
        link: "/optiscan",
        metrics: ["85% accuracy", "4 eye conditions", "ISEF Finalist"],
      },
      {
        id: 10,
        title: "AG (Autonomous Agent)",
        brief: "Desktop automation tool letting AI models control mouse, keyboard, web search, and terminal tasks.",
        image: "/ag-cover.png",
        fit: "contain",
        scrim: false,
        link: "/ag",
        metrics: ["Python", "AI automation", "Local-first"],
      },
    ],
  },
];

const lerp = (start: number, end: number, t: number): number =>
  start + (end - start) * t;

interface ProjectsProps {
  reducedMotion?: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface LetterState {
  el: HTMLDivElement;
  lineIndex: number;
  index: number;
  currentX: number;
  currentY: number;
  currentScale: number;
  targetX: number;
  targetY: number;
  targetScale: number;
  ready: boolean;
}

interface CardLayout {
  el: HTMLElement;
  baseCenterX: number;
}

const LETTERS_PER_LINE = 12;
const LINE_SPEED_MULTIPLIERS = [0.8, 1, 0.7, 0.9] as const;
const LETTER_LABELS = ["W", "O", "R", "K"] as const;
const CAMERA_Z = 20;
const CAMERA_FOV_DEG = 50;

/** Sample a point on the letter path (same geometry as the reference demo). */
const pathPoint = (t: number, yPos: number, amplitude: number): Vec3 => {
  // Clamp/wrap t into [0, 1]
  let u = t % 1;
  if (u < 0) u += 1;
  return {
    x: -25 + 50 * u,
    y: yPos + Math.sin(u * Math.PI) * -amplitude,
    z: (1 - Math.pow(Math.abs(u - 0.5) * 2, 2)) * -5,
  };
};

/**
 * Perspective project world → screen (matches THREE.PerspectiveCamera fov=50 at z=20).
 * X is flipped like the reference so letters stream right→left as scroll advances.
 */
const projectToScreen = (
  p: Vec3,
  width: number,
  height: number,
): { x: number; y: number; scale: number } => {
  const depth = CAMERA_Z - p.z;
  if (depth <= 0.01) {
    return { x: width / 2, y: height / 2, scale: 0.3 };
  }
  const fl = height / 2 / Math.tan((CAMERA_FOV_DEG * Math.PI) / 360);
  // X flipped (reference): world -X → screen right
  const x = width / 2 - (p.x * fl) / depth;
  const y = height / 2 - (p.y * fl) / depth;
  const scale = Math.min(1.1, Math.max(0.5, CAMERA_Z / depth));
  return { x, y, scale };
};

const ROW_CONFIG = [
  { yPos: 7.6, amplitude: 2 },
  { yPos: 2.6, amplitude: 1 },
  { yPos: -2.6, amplitude: -1 },
  { yPos: -7.6, amplitude: -2 },
] as const;

const Projects = ({ reducedMotion = false }: ProjectsProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const mobileCardsRef = useRef<HTMLDivElement>(null);

  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  // Pointer position lives in a ref: mouse movement must not re-render the
  // pinned section (it owns a rAF loop and a ScrollTrigger).
  const cursorPosRef = useRef({ x: 0, y: 0 });
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  const { isMobile } = useDeviceCapabilities();
  const { registerInstance } = useScrollTriggerCleanup();

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useEffect(() => {
    if (isMobile || reducedMotion) {
      setHoveredProject(null);
      document.body.style.cursor = "auto";
    }
  }, [isMobile, reducedMotion]);

  // Mobile entrance animations — 3 columns slide in cleanly (left / up / right)
  useEffect(() => {
    if (reducedMotion || !isMobile || !mobileCardsRef.current) return;
    const groups = Array.from(
      mobileCardsRef.current.querySelectorAll<HTMLElement>(".mobile-group"),
    );
    if (groups.length === 0) return;

    const triggers: ScrollTrigger[] = [];
    groups.forEach((group, colIdx) => {
      const cards = Array.from(group.querySelectorAll<HTMLElement>(".mobile-card"));
      cards.forEach((card, cardIdx) => {
        const fromVars: gsap.TweenVars =
          colIdx === 0
            ? { x: -44, y: 0 }
            : colIdx === 1
              ? { x: 0, y: 40 }
              : { x: 44, y: 0 };
        const tween = gsap.from(card, {
          ...fromVars,
          opacity: 0,
          duration: 0.65,
          delay: Math.min(cardIdx * 0.08, 0.24),
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 92%",
            toggleActions: "play none none none",
          },
        });
        if (tween.scrollTrigger) {
          triggers.push(tween.scrollTrigger);
        }
      });
    });

    return () => {
      triggers.forEach((st) => st.kill(true));
    };
  }, [isMobile, reducedMotion]);

  // Desktop showcase: letters + 3 horizontal card rows (zero per-frame layout reads, idle offscreen)
  useEffect(() => {
    if (reducedMotion || isMobile) return;
    if (
      !sectionRef.current ||
      !cardsContainerRef.current ||
      !gridCanvasRef.current ||
      !textContainerRef.current
    ) {
      return;
    }

    let isActive = true;
    let animationFrameId = 0;
    let initFrameId = 0;
    let currentXPosition = 0;
    let moveDistance = window.innerWidth * 2.5;
    let scrollProgress = 0;
    let cardLayouts: CardLayout[] = [];

    const gridCanvas = gridCanvasRef.current;
    const gridCtx = gridCanvas.getContext("2d");
    if (!gridCtx) return;

    const textContainer = textContainerRef.current;
    textContainer.innerHTML = "";

    // --- Dot grid ---
    const resizeGridCanvas = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      gridCanvas.width = w * dpr;
      gridCanvas.height = h * dpr;
      gridCanvas.style.width = `${w}px`;
      gridCanvas.style.height = `${h}px`;
      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeGridCanvas();

    const drawGrid = (progress = 0): void => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      gridCtx.fillStyle = "#0a0a0a";
      gridCtx.fillRect(0, 0, w, h);
      gridCtx.fillStyle = "rgba(47, 128, 196, 0.45)";
      const spacing = 30;
      const rows = Math.ceil(h / spacing) + 1;
      const cols = Math.ceil(w / spacing) + 15;
      const offset = (progress * spacing * 10) % spacing;
      gridCtx.beginPath();
      for (let y = 0; y < rows; y++) {
        const py = y * spacing;
        for (let x = 0; x < cols; x++) {
          const px = x * spacing - offset;
          gridCtx.moveTo(px + 1, py);
          gridCtx.arc(px, py, 1, 0, Math.PI * 2);
        }
      }
      gridCtx.fill();
    };

    // --- Letters: create DOM nodes with positions already applied (no top-left flash) ---
    const letters: LetterState[] = [];
    const vw0 = window.innerWidth;
    const vh0 = window.innerHeight;

    ROW_CONFIG.forEach((row, lineIndex) => {
      for (let i = 0; i < LETTERS_PER_LINE; i++) {
        const t = i / (LETTERS_PER_LINE - 1);
        const world = pathPoint(t, row.yPos, row.amplitude);
        const screen = projectToScreen(world, vw0, vh0);

        const el = document.createElement("div");
        el.className = "letter-3d";
        el.textContent = LETTER_LABELS[lineIndex];
        el.setAttribute("aria-hidden", "true");
        // Position BEFORE insert so nothing paints at (0,0)
        el.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -50%) scale(${screen.scale})`;
        el.style.opacity = "0.75";
        textContainer.appendChild(el);

        letters.push({
          el,
          lineIndex,
          index: i,
          currentX: screen.x,
          currentY: screen.y,
          currentScale: screen.scale,
          targetX: screen.x,
          targetY: screen.y,
          targetScale: screen.scale,
          ready: true,
        });
      }
    });

    const updateLetterTargets = (progress: number): void => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const letter of letters) {
        const row = ROW_CONFIG[letter.lineIndex];
        const t =
          (letter.index / (LETTERS_PER_LINE - 1) +
            progress * LINE_SPEED_MULTIPLIERS[letter.lineIndex]) %
          1;
        const world = pathPoint(t, row.yPos, row.amplitude);
        const screen = projectToScreen(world, w, h);
        letter.targetX = screen.x;
        letter.targetY = screen.y;
        letter.targetScale = screen.scale;
      }
    };

    const updateLetterElements = (): number => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const fade = Math.min(200, w * 0.13);
      const baseOp = 0.75;
      let maxDelta = 0;

      for (const letter of letters) {
        const dx = letter.targetX - letter.currentX;
        const dy = letter.targetY - letter.currentY;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        // Snap on wrap-around so letters don't slide across the whole screen
        if (absDx > w * 0.5) {
          letter.currentX = letter.targetX;
          letter.currentY = letter.targetY;
          letter.currentScale = letter.targetScale;
        } else if (absDx <= 0.2 && absDy <= 0.2) {
          letter.currentX = letter.targetX;
          letter.currentY = letter.targetY;
          letter.currentScale = letter.targetScale;
        } else {
          letter.currentX = lerp(letter.currentX, letter.targetX, 0.12);
          letter.currentY = lerp(letter.currentY, letter.targetY, 0.12);
          letter.currentScale = lerp(
            letter.currentScale,
            letter.targetScale,
            0.12,
          );
          maxDelta = Math.max(
            maxDelta,
            Math.abs(letter.targetX - letter.currentX),
            Math.abs(letter.targetY - letter.currentY),
          );
        }

        let op = baseOp;
        if (letter.currentX < fade) op *= Math.max(0, letter.currentX / fade);
        else if (letter.currentX > w - fade)
          op *= Math.max(0, (w - letter.currentX) / fade);
        if (letter.currentY < fade * 0.5)
          op *= Math.max(0, letter.currentY / (fade * 0.5));
        else if (letter.currentY > h - fade * 0.5)
          op *= Math.max(0, (h - letter.currentY) / (fade * 0.5));

        const off =
          letter.currentX < -200 ||
          letter.currentX > w + 200 ||
          letter.currentY < -200 ||
          letter.currentY > h + 200;

        letter.el.style.opacity = off ? "0" : String(op);
        letter.el.style.transform = `translate3d(${letter.currentX}px, ${letter.currentY}px, 0) translate(-50%, -50%) scale(${letter.currentScale})`;
      }

      return maxDelta;
    };

    // --- Cards: measure un-transformed X centers once on mount/resize ---
    const measureLayout = (): number => {
      const container = cardsContainerRef.current;
      if (!container) return window.innerWidth * 2.5;

      const savedX = currentXPosition;
      const vwHalf = window.innerWidth / 2;
      gsap.set(container, { x: 0 });

      const rows = Array.from(container.querySelectorAll<HTMLElement>(".cards-row"));
      const nextLayouts: CardLayout[] = [];
      let maxDist = 0;

      rows.forEach((row) => {
        const rowCards = Array.from(row.querySelectorAll<HTMLElement>(".showcase-card"));
        rowCards.forEach((card) => {
          const prevTransform = card.style.transform;
          card.style.transform = "none";
          const rect = card.getBoundingClientRect();
          card.style.transform = prevTransform;
          const baseCenterX = rect.left + rect.width / 2;
          nextLayouts.push({ el: card, baseCenterX });
        });
        const lastCard = nextLayouts[nextLayouts.length - 1];
        if (rowCards.length > 0 && lastCard) {
          maxDist = Math.max(maxDist, lastCard.baseCenterX - vwHalf);
        }
      });

      cardLayouts = nextLayouts;
      gsap.set(container, { x: savedX });
      return Math.max(maxDist, window.innerWidth * 1.5);
    };

    const updateCards = (): number => {
      const container = cardsContainerRef.current;
      if (!container) return 0;

      const targetX = -moveDistance * scrollProgress;
      const deltaX = Math.abs(targetX - currentXPosition);
      currentXPosition =
        deltaX <= 0.2 ? targetX : lerp(currentXPosition, targetX, 0.1);
      gsap.set(container, { x: currentXPosition });

      const vwHalf = window.innerWidth / 2 || 1;
      for (let i = 0; i < cardLayouts.length; i++) {
        const card = cardLayouts[i];
        const cardCenter = card.baseCenterX + currentXPosition;
        const distNorm = (cardCenter - vwHalf) / vwHalf;
        const clamped = Math.max(-1.2, Math.min(1.2, distNorm));
        card.el.style.transform = `rotateY(${-clamped * 8}deg) translateZ(${-Math.abs(clamped) * 40}px)`;
      }

      return Math.abs(targetX - currentXPosition);
    };

    const animate = (): void => {
      animationFrameId = 0;
      if (!isActive) return;
      updateLetterTargets(scrollProgress);
      const letterDelta = updateLetterElements();
      const cardDelta = updateCards();

      if (cardDelta > 0.2 || letterDelta > 0.2) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const scheduleRaf = (): void => {
      if (!isActive || animationFrameId !== 0) return;
      animationFrameId = requestAnimationFrame(animate);
    };

    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "+=450%",
      pin: true,
      pinSpacing: true,
      scrub: 1,
      onUpdate: (self) => {
        scrollProgress = self.progress;
        updateLetterTargets(self.progress);
        drawGrid(self.progress);
        scheduleRaf();
      },
      onToggle: (self) => {
        if (self.isActive) {
          scheduleRaf();
        }
      },
    });
    registerInstance(st);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && sectionRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            scheduleRaf();
          }
        },
        { threshold: 0 },
      );
      observer.observe(sectionRef.current);
    }

    initFrameId = requestAnimationFrame(() => {
      if (!isActive) return;
      moveDistance = measureLayout();
      updateCards();
      ScrollTrigger.refresh();
      scheduleRaf();
    });

    drawGrid(0);
    updateLetterTargets(0);
    updateLetterElements();
    scheduleRaf();

    const handleResize = (): void => {
      resizeGridCanvas();
      drawGrid(scrollProgress);
      moveDistance = measureLayout();
      currentXPosition = -moveDistance * scrollProgress;
      updateCards();
      // Snap letters to new projection on resize (no long lerp from old coords)
      updateLetterTargets(scrollProgress);
      for (const letter of letters) {
        letter.currentX = letter.targetX;
        letter.currentY = letter.targetY;
        letter.currentScale = letter.targetScale;
      }
      updateLetterElements();
      scheduleRaf();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isActive = false;
      cancelAnimationFrame(initFrameId);
      if (animationFrameId !== 0) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      st.kill(true);
      if (sectionRef.current) {
        gsap.set(sectionRef.current, { opacity: 1, clearProps: "opacity" });
      }
      textContainer.innerHTML = "";
    };
  }, [isMobile, reducedMotion, registerInstance]);

  // Fade showcase as contact approaches
  useEffect(() => {
    if (reducedMotion || isMobile) return;
    const contactSection = document.getElementById("contact");
    if (!contactSection) return;
    const fadeOnVerticalTrigger = ScrollTrigger.create({
      trigger: contactSection,
      start: "top bottom",
      end: "top 30%",
      scrub: 1,
      onUpdate: (self) => {
        if (!sectionRef.current) return;
        gsap.set(sectionRef.current, { opacity: 1 - self.progress * 0.9 });
      },
    });
    registerInstance(fadeOnVerticalTrigger);
    return () => {
      fadeOnVerticalTrigger.kill();
    };
  }, [isMobile, reducedMotion, registerInstance]);

  const handleMouseEnter = (
    project: Project,
    e: MouseEvent<HTMLDivElement>,
  ): void => {
    if (isMobile) return;
    cursorPosRef.current = { x: e.clientX, y: e.clientY };
    setHoveredProject(project);
    document.body.style.cursor = "none";
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>): void => {
    if (isMobile) return;
    cursorPosRef.current.x = e.clientX;
    cursorPosRef.current.y = e.clientY;
  };

  const handleMouseLeave = (): void => {
    setHoveredProject(null);
    document.body.style.cursor = "auto";
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>, link: string): void => {
    if (link === "#wip") {
      e.preventDefault();
      return;
    }
    if (link.startsWith("/")) {
      e.preventDefault();
      window.location.hash = link;
      return;
    }
    if (link.startsWith("http://") || link.startsWith("https://")) {
      e.preventDefault();
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const renderProjectCard = (
    project: Project,
    index: number,
    variant: "mobile" | "static",
  ) => (
    <div
      key={project.id}
      className={variant === "mobile" ? "mobile-card" : "static-card"}
      style={{ "--card-index": index } as CSSProperties}
      onClick={(e) => handleClick(e, project.link)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick(
            e as unknown as MouseEvent<HTMLDivElement>,
            project.link,
          );
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View project: ${project.title}`}
    >
      <div
        className={`${variant === "mobile" ? "mobile-card-visual" : "static-card-visual"}${project.scrim === false ? " project-card-visual--contain" : ""}`}
      >
        {failedImages.has(project.id) ? (
          <div className="mobile-card-fallback">
            <span className="mobile-card-fallback-icon">{project.title[0]}</span>
          </div>
        ) : (
          <img
            src={project.image}
            alt={project.title}
            style={{ objectFit: project.fit ?? "cover" }}
            loading="lazy"
            onError={() =>
              setFailedImages((prev) => new Set(prev).add(project.id))
            }
          />
        )}
        {variant === "mobile" && <div className="mobile-card-accent" />}
      </div>
      <div
        className={variant === "mobile" ? "mobile-card-body" : "static-card-body"}
      >
        <div className="mobile-card-header">
          <span className="mobile-card-number">
            {String(project.id).padStart(2, "0")}
          </span>
          <h4 className="mobile-card-title">{project.title}</h4>
        </div>
        <p className="mobile-card-brief">{project.brief}</p>
        <div className="mobile-card-footer">
          <div className="mobile-card-metrics">
            {project.metrics.map((metric, i) => (
              <span key={i} className="mobile-card-metric">
                {metric}
              </span>
            ))}
          </div>
          <span className="mobile-card-arrow" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );

  let view: ReactElement;

  if (isMobile) {
    view = (
      <section
        key="mobile"
        className="projects mobile-projects"
        id="projects"
        ref={sectionRef}
      >
        <div className="projects-header">
          <div className="projects-label">What I've Built</div>
          <h2 className="projects-title">Selected Works</h2>
          <p className="projects-subtitle">
            Each project solves a real problem — tap to explore
          </p>
        </div>
        <div className="mobile-cards" ref={mobileCardsRef}>
          {projectGroups.map((group) => (
            <div key={group.id} className="project-group mobile-group">
              <div className="project-group-header">
                <span className="project-group-number">{group.number}</span>
                <h3 className="project-group-title">{group.label}</h3>
              </div>
              <div className="mobile-group-cards">
                {group.items.map((project, index) =>
                  renderProjectCard(project, index, "mobile"),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  } else if (reducedMotion) {
    view = (
      <section
        key="static"
        className="projects static-projects"
        id="projects"
        ref={sectionRef}
      >
        <div className="projects-header">
          <div className="projects-label">What I've Built</div>
          <h2 className="projects-title">Selected Works</h2>
          <p className="projects-subtitle">
            Each project solves a real problem — click to explore
          </p>
        </div>
        <div className="static-groups">
          {projectGroups.map((group) => (
            <div key={group.id} className="project-group static-group">
              <div className="project-group-header">
                <span className="project-group-number">{group.number}</span>
                <h3 className="project-group-title">{group.label}</h3>
              </div>
              <div className="static-cards">
                {group.items.map((project, index) =>
                  renderProjectCard(project, index, "static"),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  } else {
    view = (
      <div key="desktop" className="showcase-pin-host">
        <section
          className="showcase-work"
          id="projects"
          ref={sectionRef}
        >
        <canvas id="grid-canvas" ref={gridCanvasRef} aria-hidden="true" />
        <div className="text-container" ref={textContainerRef} aria-hidden="true" />

        <p className="scroll-explore-text" aria-hidden="true">
          Scroll to explore
        </p>

        <div className="cards-wrapper">
          <div className="cards-container" ref={cardsContainerRef}>
            {projectGroups.map((group) => (
              <div key={group.id} className="cards-row">
                <div className="cards-row-label">
                  <span>{group.number}</span>
                  <span>{group.label}</span>
                </div>
                {group.items.map((project) => (
                  <div
                    key={project.id}
                    className={`showcase-card${project.scrim === false ? " showcase-card--no-scrim" : ""}`}
                    onClick={(e) => handleClick(e, project.link)}
                    onMouseEnter={(e) => handleMouseEnter(project, e)}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleClick(
                          e as unknown as MouseEvent<HTMLDivElement>,
                          project.link,
                        );
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View project: ${project.title} — ${project.brief}`}
                  >
                    <div className="card-content">
                      <div className="card-img">
                        {failedImages.has(project.id) ? (
                          <div className="card-img-fallback">
                            <span
                              className="card-img-fallback-icon"
                              aria-hidden="true"
                            >
                              {project.title[0]}
                            </span>
                            <span>{project.title}</span>
                          </div>
                        ) : (
                          <img
                            src={project.image}
                            alt={project.title}
                            style={{ objectFit: project.fit ?? "cover" }}
                            onError={() =>
                              setFailedImages((prev) =>
                                new Set(prev).add(project.id),
                              )
                            }
                          />
                        )}
                      </div>
                      <div className="card-info">
                        <h3 className="card-title">{project.title}</h3>
                        <p className="card-brief">{project.brief}</p>
                        <div className="card-metrics">
                          {project.metrics.map((metric, i) => (
                            <span key={i} className="card-metric">
                              {metric}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

          {hoveredProject && (
            <CustomCursor project={hoveredProject} positionRef={cursorPosRef} />
          )}
        </section>
      </div>
    );
  }

  return <div className="projects-root">{view}</div>;
};

export default Projects;
