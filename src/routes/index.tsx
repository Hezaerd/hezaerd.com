import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { site } from "@/data/site";
import { smoothstep } from "@/scripts/ease";
import type { FlockScene } from "@/scripts/flock";
import { globe, glyph, tiles } from "@/scripts/formations";
import { profileJsonLd } from "@/data/structured";
import { seo } from "@/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({ path: "/" }),
    scripts: [{ type: "application/ld+json", children: profileJsonLd() }],
  }),
  component: Home,
});

type HomeScene = FlockScene & {
  id: string;
  label?: string;
  /** Keeps the flock faint behind this scene's text. */
  dim?: boolean;
  position: string;
  width: string;
  content: ReactNode;
};

const sidePosition = "justify-end pb-[clamp(1rem,6svh,3.5rem)] md:justify-center md:pb-0";
const sideWidth = "w-fit max-w-md md:max-w-[min(28rem,calc(50%_-_1.5rem))]";
const sectionHeading = "text-[clamp(2.75rem,7vw,5rem)] leading-none font-[640] tracking-[-0.045em] [font-stretch:110%]";
const scenes: [HomeScene, ...HomeScene[]] = [
  {
    id: "hero",
    dim: true,
    form: "sheet",
    centre: { wide: [0.68, 0.38], narrow: [0.5, 0.3] },
    scale: 1,
    position: "justify-end pb-20 md:pb-28",
    width: "w-fit max-w-xl lg:max-w-none",
    content: (
      <>
        <h1 className="text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.86] font-[640] tracking-[-0.045em] [font-stretch:110%]">
          {site.name}
        </h1>
        <p className="mt-6 text-lg text-foreground sm:text-xl">{site.role}</p>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted italic lg:max-w-none">
          {site.tagline}
        </p>
      </>
    ),
  },
  {
    id: "about",
    label: "About",
    form: globe([12, -72], [14.64, -61.02]),
    centre: { wide: [0.71, 0.48], narrow: [0.5, 0.25] },
    scale: 0.56,
    turn: (time) => [0.08 * Math.sin(time * 0.15), 0.03 * Math.sin(time * 0.13)],
    grab: true,
    reserve: true,
    position: sidePosition,
    width: sideWidth,
    content: (
      <>
        <h2 className={sectionHeading}>About</h2>
        <p className="mt-2 text-base text-foreground sm:text-lg">{site.locationLine}</p>
        <p className="mt-4 text-base leading-snug text-muted sm:text-lg">{site.about}</p>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {site.stack.map(({ label, items }) => (
            <div key={label} className="contents">
              <dt className="text-faint">{label}</dt>
              <dd className="text-foreground">{items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    id: "apps",
    label: "Apps",
    form: tiles(2, 2),
    centre: { wide: [0.73, 0.47], narrow: [0.5, 0.27] },
    scale: 0.5,
    turn: (time) => [0.12 * Math.sin(time * 0.17), 0.05 * Math.sin(time * 0.11)],
    position: sidePosition,
    width: sideWidth,
    content: (
      <>
        <h2 className={sectionHeading}>Apps</h2>
        <p className="mt-4 text-base leading-snug text-muted sm:text-lg">{site.apps.intro}</p>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {site.apps.items.map(({ name, detail, href }) => (
            <div key={name} className="contents">
              <dt>
                <a className="link text-foreground" href={href}>
                  {name}
                </a>
              </dt>
              <dd className="text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
        <a className="link mt-6 inline-block text-sm text-muted" href={site.apps.docs}>
          {new URL(site.apps.docs).host}
        </a>
      </>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    form: glyph("@"),
    centre: { wide: [0.75, 0.47], narrow: [0.5, 0.3] },
    scale: 0.54,
    position: sidePosition,
    width: sideWidth,
    content: (
      <>
        <h2 className={sectionHeading}>Contact</h2>
        <a className="link mt-4 inline-block text-lg text-foreground" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          {site.links.map(({ label, href }) => (
            <li key={label}>
              <a className="link" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </>
    ),
  },
];

function Home() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    const trackEl = track.current!;
    const stageEl = stage.current!;
    const blocks = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-flock-scene]"));
    const links = Array.from(stageEl.querySelectorAll<HTMLAnchorElement>("[data-section-link]"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let progress = 0;
    let raf = 0;

    const update = () => {
      const height = Math.max(1, stageEl.clientHeight);
      progress = Math.max(0, Math.min(scenes.length - 1, -trackEl.getBoundingClientRect().top / height));
      blocks.forEach((block, i) => {
        const offset = progress - i;
        const opacity = 1 - smoothstep(0.12, 0.42, Math.abs(offset));
        block.style.opacity = String(opacity);
        block.style.translate = motion.matches ? "" : `0 ${-offset * 32}px`;
        block.style.pointerEvents = opacity > 0 ? "auto" : "none";
        // Safari on iOS can still paint an opacity-0 scene as a faint ghost. Clipping it away stops the
        // paint but, unlike visibility, keeps it focusable and in the accessibility tree.
        block.style.clipPath = opacity > 0 ? "" : "inset(50%)";
      });
      const active = scenes[Math.round(progress)].id;
      links.forEach((link) => link.setAttribute("aria-current", String(link.dataset.sectionLink === active)));
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    window.addEventListener("scroll", schedule, { passive: true, signal });
    window.addEventListener("resize", schedule, { signal });
    motion.addEventListener("change", schedule, { signal });
    const sceneTop = (index: number) => window.scrollY + trackEl.getBoundingClientRect().top + index * stageEl.clientHeight;
    stageEl.addEventListener(
      "focusin",
      (event) => {
        const block = (event.target as HTMLElement).closest<HTMLElement>("[data-flock-scene]");
        if (!block) return;
        window.scrollTo({ top: sceneTop(blocks.indexOf(block)), behavior: "instant" });
        update();
      },
      { signal },
    );

    // One wheel gesture moves one scene. A trackpad swipe streams wheel events
    // through its momentum, so a gesture ends once they go quiet.
    let target = -1;
    let quiet = 0;
    window.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        event.preventDefault();
        clearTimeout(quiet);
        quiet = window.setTimeout(() => (target = -1), 180);
        if (target >= 0) return;
        target = Math.max(0, Math.min(scenes.length - 1, Math.round(progress) + Math.sign(event.deltaY)));
        window.scrollTo({ top: sceneTop(target), behavior: motion.matches ? "instant" : "smooth" });
      },
      { passive: false, signal },
    );
    update();

    // The flock and its WebGPU runtime are most of the page's JavaScript, so they load after the page is
    // interactive, and not at all where there is no WebGPU: the black backdrop is the fallback.
    if ("gpu" in navigator) {
      import("@/scripts/flock")
        .then(({ mountFlock }) =>
          signal.aborted
            ? false
            : mountFlock(canvas.current!, {
                scenes,
                progress: () => progress,
                signal,
                shape: "streak",
                cell: 1,
                size: 1.5,
                clear: blocks.map((block, i) => (scenes[i].dim ? block.parentElement : null)),
              }),
        )
        .then((ok) => ok && requestAnimationFrame(() => !signal.aborted && setLit(true)))
        .catch(() => {});
    }
    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="top"
      ref={track}
      data-flock-track
      className="relative"
      style={{ minHeight: `calc(${scenes.length - 1} * 100svh + 100dvh)` }}
    >
      {scenes.map(({ id }, i) => (
        <div
          key={id}
          id={id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-px snap-start"
          style={{ top: `${i * 100}svh` }}
        />
      ))}
      <div ref={stage} className="sticky top-0 isolate h-svh overflow-clip">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={`absolute inset-0 -z-10 h-full w-full [touch-action:pan-y_pinch-zoom] transition-opacity duration-1000 motion-reduce:transition-none ${lit ? "" : "opacity-0"}`}
        />
        <nav
          aria-label="Sections"
          className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-6xl justify-end gap-6 px-5 py-6 text-sm sm:px-8"
        >
          {scenes.map(({ id, label }) =>
            label ? (
              <a
                key={id}
                href={`#${id}`}
                data-section-link={id}
                className="link text-muted aria-[current=true]:text-foreground"
              >
                {label}
              </a>
            ) : null,
          )}
        </nav>
        {scenes.map(({ id, position, width, content }, i) => (
          <div
            key={id}
            className={`pointer-events-none absolute inset-0 mx-auto flex max-w-6xl flex-col px-5 sm:px-8 ${position}`}
          >
            <div className={width}>
              <div
                data-flock-scene={id}
                style={{
                  opacity: i === 0 ? 1 : 0,
                  pointerEvents: i === 0 ? "auto" : "none",
                  clipPath: i === 0 ? undefined : "inset(50%)",
                }}
              >
                {content}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
