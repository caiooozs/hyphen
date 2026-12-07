"use client";

import { useRef, type ReactNode } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";
import { mediaQueries } from "@/lib/animations/animation-config";

type Flags = { motion: boolean; sm: boolean; md: boolean; lg: boolean; xl: boolean };

/** Seconds per character: editor, terminal, explorer rename. */
const TYPE = 0.034;
const TERM = 0.04;
const RENAME = 0.03;
/** Each team member types at their own pace (seconds per character). */
const TEAM_SPEEDS = [0.036, 0.044, 0.031, 0.047, 0.039];
/** Gap between team members starting their row. */
const TEAM_STAGGER = 0.42;
/** Wait for the hero entrance before the first scene. */
const START_DELAY = 1.3;
/** Distance from the cursor element's box to the arrow's tip. */
const TIP = 3;

/**
 * Plays the story inside <HeroWindow> as one looping timeline:
 *
 *   1. the team shows up (avatars) and "equipe" opens equipe.json; every
 *      member types their own `"name": "staff"` row at the same time
 *   2. terminal: `git checkout -b proximo-passo`; "você" joins, clicks
 *      New File, proximo-passo.md opens and gets written; the preview window
 *      slides in and fills up. Meanwhile "equipe" opens the canais folder
 *   3. "comunidade" joins, writes the reply and ticks "aprender junto"
 *   4. "você" drags the preview aside, then adds, commits and pushes
 *   5. everything fades back to the first frame, and it loops
 *
 * Each breakpoint plays the parts it can show (explorer and avatars from md,
 * cursors and terminal from lg, preview from xl). Paused while the hero is
 * off-screen; rebuilt after ScrollTrigger refreshes (resize, fonts) so cursor
 * targets stay exact. With reduced motion nothing runs and the
 * server-rendered frame stays.
 */
export function WindowDemo({ children }: { children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const host = hostRef.current;
      if (!host) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: mediaQueries.motion,
          sm: "(min-width: 640px)",
          md: "(min-width: 768px)",
          lg: "(min-width: 1024px)",
          xl: "(min-width: 1280px)",
        },
        (context) => {
          const { motion, sm, md, lg, xl } = context.conditions as Flags;
          const root = host.querySelector<HTMLElement>("[data-demo-root]");
          if (!motion || !root) return;

          const q = (selector: string) =>
            root.querySelector<HTMLElement>(selector);
          const qa = (selector: string) =>
            gsap.utils.toArray<HTMLElement>(selector, root);
          const present = <T,>(...items: (T | null | undefined)[]) =>
            items.filter((item): item is T => item != null);

          const el = {
            termRows: qa("[data-term-row]"),
            termTyped: qa("[data-term-row] [data-type]"),
            termCarets: qa("[data-cmd-caret]"),
            termPrompt: q("[data-term-prompt]"),
            termBody: q("[data-term-body]"),
            termPane: q("[data-term-pane]"),
            newFileBtn: q("[data-newfile]"),
            fileCode: q("[data-file='code']"),
            fileTeam: q("[data-file='team']"),
            fileNew: q("[data-file='new']"),
            fileNewName: q("[data-file='new'] [data-name]"),
            folder: q("[data-folder]"),
            folderKids: q("[data-folder-children]"),
            folderItems: qa("[data-folder-children] li"),
            tabCode: q("[data-tab='code']"),
            tabTeam: q("[data-tab='team']"),
            tabNew: q("[data-tab='new']"),
            docCode: q("[data-doc='code']"),
            docTeam: q("[data-doc='team']"),
            docNext: q("[data-doc='next']"),
            teamRows: qa("[data-team-row]"),
            teamSegs: qa("[data-team-row] [data-seg]"),
            teamCarets: qa("[data-team-row] [data-caret]"),
            mdLines: qa("[data-md-line]"),
            segs: qa("[data-md-line] [data-seg]"),
            carets: qa("[data-md-line] [data-caret]"),
            checkLine: q("[data-check-line]"),
            checkBox: q("[data-check-box]"),
            preview: q("[data-preview]"),
            previewBar: q("[data-preview-bar]"),
            previewItems: qa("[data-preview-item]"),
            team: q("[data-cursor='team']"),
            you: q("[data-cursor='you']"),
            community: q("[data-cursor='community']"),
            avStaff: qa("[data-avatar='staff']"),
            avYou: q("[data-avatar='you']"),
            avCommunity: q("[data-avatar='community']"),
          };
          const cursors = present(el.team, el.you, el.community);
          const avatars = present(...el.avStaff, el.avYou, el.avCommunity);

          /** The first frame. Applied before playing and again at each loop end. */
          const initial: Array<[gsap.TweenTarget, gsap.TweenVars]> = [
            [el.termRows, { display: "none" }],
            [el.termTyped, { text: "" }],
            [el.termCarets, { autoAlpha: 0 }],
            [present(el.termPrompt), { display: "block" }],
            [el.teamRows, { display: "none" }],
            [el.teamSegs, { text: "" }],
            [el.teamCarets, { autoAlpha: 0 }],
            [el.mdLines, { display: "none" }],
            [el.segs, { text: "" }],
            [el.carets, { autoAlpha: 0 }],
            [present(el.docCode), { autoAlpha: 1 }],
            [present(el.docTeam, el.docNext), { autoAlpha: 0 }],
            [present(el.tabCode, el.tabTeam, el.tabNew), { clearProps: "display" }],
            [present(el.tabCode, el.fileCode), { attr: { "data-active": "true" } }],
            [present(el.tabTeam, el.fileTeam), { attr: { "data-active": "false" } }],
            [present(el.tabNew), { autoAlpha: 0, x: -8, attr: { "data-active": "false" } }],
            [present(el.fileNew), { autoAlpha: 0, x: -6, attr: { "data-active": "false" } }],
            [present(el.fileNewName), { text: "" }],
            [present(el.newFileBtn), { attr: { "data-pressed": "false" } }],
            [present(el.folder), { attr: { "data-open": "false", "data-active": "false" } }],
            [present(el.folderKids), { display: "none" }],
            [el.folderItems, { autoAlpha: 0, x: -6 }],
            [present(el.checkBox), { attr: { "data-done": "false" } }],
            [present(el.preview), { autoAlpha: 0, x: 0, y: 0, xPercent: 14, rotate: 1.5 }],
            [el.previewItems, { autoAlpha: 0, y: 6 }],
            [cursors, { autoAlpha: 0, scale: 1 }],
            [avatars, { autoAlpha: 0, scale: 0.6 }],
            [present(el.avYou, el.avCommunity), { display: "none" }],
            [present(el.termBody), { autoAlpha: 1 }],
          ];
          const applyInitial = () =>
            initial.forEach(([targets, vars]) => gsap.set(targets, vars));

          /** Layout position inside the window (transforms ignored). */
          const point = (node: HTMLElement | null, ax = 0.5, ay = 0.5) => {
            if (!node) return { x: 0, y: 0 };
            let x = 0;
            let y = 0;
            let current: HTMLElement | null = node;
            while (current && current !== root) {
              x += current.offsetLeft;
              y += current.offsetTop;
              current = current.offsetParent as HTMLElement | null;
            }
            return { x: x + node.offsetWidth * ax, y: y + node.offsetHeight * ay };
          };

          const build = () => {
            const tl = gsap.timeline({
              repeat: -1,
              paused: true,
              defaults: { ease: "power3.inOut" },
            });

            // ---- Geometry (measured now, rebuilt on refresh) ----
            const width = root.clientWidth;
            const height = root.clientHeight;
            const doc = el.docNext;
            const docStyle = doc ? getComputedStyle(doc) : null;
            const lineHeight = docStyle ? parseFloat(docStyle.lineHeight) : 28;
            const padTop = docStyle ? parseFloat(docStyle.paddingTop) : 20;
            const firstCode = q("[data-doc='code'] [data-code]");
            const charWidth = firstCode
              ? firstCode.offsetWidth / Math.max(firstCode.textContent?.length ?? 1, 1)
              : 7.8;
            const docOrigin = point(doc, 0, 0);
            const textX = docOrigin.x + (q("[data-lineno]")?.offsetWidth ?? 56);
            const lineY = (index: number) =>
              docOrigin.y + padTop + lineHeight * index + lineHeight / 2;
            const lineText = (line: HTMLElement) =>
              Array.from(line.querySelectorAll<HTMLElement>("[data-seg]"))
                .map((seg) => seg.dataset.text ?? "")
                .join("");

            // ---- Building blocks ----
            const type = (node: HTMLElement | null, at: number, speed: number) => {
              const text = node?.dataset.text ?? "";
              if (!node || !text) return at;
              const duration = text.length * speed;
              tl.to(node, { text: { value: text }, duration, ease: "none" }, at);
              return at + duration;
            };
            const moveTo = (
              cursor: HTMLElement | null,
              to: { x: number; y: number },
              at: number,
              duration = 0.9,
            ) => {
              if (!cursor) return at;
              tl.to(cursor, { x: to.x - TIP, y: to.y - TIP, duration }, at);
              return at + duration;
            };
            const click = (cursor: HTMLElement | null, at: number) => {
              if (!cursor) return at;
              tl.to(cursor, { scale: 0.86, duration: 0.09, ease: "power2.out", transformOrigin: "3px 3px" }, at)
                .to(cursor, { scale: 1, duration: 0.18, ease: "power2.out" }, at + 0.09)
                .fromTo(
                  cursor.querySelector("[data-ripple]"),
                  { scale: 0.3, autoAlpha: 0.9 },
                  { scale: 1.9, autoAlpha: 0, duration: 0.5, ease: "power2.out" },
                  at,
                );
              return at + 0.3;
            };
            /** A cursor shows up from `from`, already moving. */
            const enter = (
              cursor: HTMLElement | null,
              from: { x: number; y: number },
              at: number,
            ) => {
              if (!cursor) return;
              tl.set(cursor, { x: from.x, y: from.y }, at);
              tl.to(cursor, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, at);
            };
            /** Someone joins the file: their avatar pops into the title bar. */
            const join = (avatar: HTMLElement | null, at: number) => {
              if (!md || !avatar) return;
              tl.set(avatar, { display: "block" }, at);
              tl.to(avatar, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" }, at);
            };
            /** A command takes over the prompt line while it is typed; its output brings the prompt back. */
            const termRow = (index: number, at: number) => {
              const row = el.termRows[index];
              if (!row) return at;
              tl.set(row, { display: "block" }, at);
              const typed = row.querySelector<HTMLElement>("[data-type]");
              if (!typed) {
                tl.set(present(el.termPrompt), { display: "block" }, at);
                return at + 0.15;
              }
              const caret = row.querySelector("[data-cmd-caret]");
              tl.set(present(el.termPrompt), { display: "none" }, at);
              if (caret) tl.set(caret, { autoAlpha: 1 }, at);
              const end = type(typed, at + 0.25, TERM);
              if (caret) tl.set(caret, { autoAlpha: 0 }, end + 0.25);
              return end + 0.3;
            };
            const typeLine = (index: number, at: number) => {
              const line = el.mdLines[index];
              if (!line) return at;
              tl.set(line, { display: "flex" }, at);
              const caret = line.querySelector("[data-caret]");
              if (caret) tl.set(caret, { autoAlpha: 1 }, at);
              let end = at;
              line.querySelectorAll<HTMLElement>("[data-seg]").forEach((seg) => {
                end = type(seg, end, TYPE);
              });
              return end;
            };
            const hideCaret = (index: number, at: number) => {
              const caret = el.mdLines[index]?.querySelector("[data-caret]");
              if (caret) tl.set(caret, { autoAlpha: 0 }, at);
            };
            const showPreviewItem = (index: number, at: number) => {
              const item = root.querySelector(`[data-preview-item="${index}"]`);
              if (xl && item) {
                tl.to(item, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, at);
              }
            };
            /** Show one file in the editor: its tab, its explorer entry, its document. */
            const open = (
              file: HTMLElement | null,
              tab: HTMLElement | null,
              show: HTMLElement | null,
              at: number,
            ) => {
              if (md) {
                tl.set(present(el.fileCode, el.fileTeam, el.fileNew), { attr: { "data-active": "false" } }, at);
                tl.set(present(file), { attr: { "data-active": "true" } }, at);
              }
              const tabs = present(el.tabCode, el.tabTeam, el.tabNew);
              tl.set(tabs, { attr: { "data-active": "false" } }, at);
              tl.set(present(tab), { attr: { "data-active": "true" } }, at);
              if (!sm) {
                // Room for one tab only: show the open file's.
                tl.set(tabs.filter((other) => other !== tab), { display: "none" }, at);
                tl.set(present(tab), { display: "flex" }, at);
              }
              const others = present(el.docCode, el.docTeam, el.docNext).filter((d) => d !== show);
              tl.to(others, { autoAlpha: 0, duration: 0.25, ease: "power1.out" }, at);
              tl.to(present(show), { autoAlpha: 1, duration: 0.25, ease: "power1.out" }, at + 0.1);
            };

            const replyLine = el.mdLines.length - 1;
            let t = 0.5;

            // ---- 1. The team fills equipe.json together ----
            el.avStaff.forEach((avatar, i) => join(avatar, t + i * 0.12));
            if (lg && el.team) {
              enter(el.team, { x: width * 0.42, y: height * 0.82 }, t);
              t = moveTo(el.team, point(el.fileTeam, 0.4, 0.5), t + 0.15, 1);
              t = click(el.team, t);
            } else {
              t += 0.9;
            }
            open(el.fileTeam, el.tabTeam, el.docTeam, t);
            t += 0.5;

            // Everyone writes their own row, each at their own pace.
            const teamStart = t;
            let teamEnd = t;
            el.teamRows.forEach((row, i) => {
              const at = teamStart + i * TEAM_STAGGER + (i % 2) * 0.12;
              const speed = TEAM_SPEEDS[i % TEAM_SPEEDS.length];
              const caret = row.querySelector("[data-caret]");
              tl.set(row, { display: "flex" }, at);
              if (caret) tl.to(caret, { autoAlpha: 1, duration: 0.2, ease: "power1.out" }, at);
              let end = at + 0.3;
              row.querySelectorAll<HTMLElement>("[data-seg]").forEach((seg) => {
                end = type(seg, end, speed) + 0.06;
              });
              if (caret) tl.to(caret, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, end + 0.9);
              teamEnd = Math.max(teamEnd, end);
            });
            // "equipe" steps back to the explorer and waits there.
            const parked = { x: point(el.folder, 0.72, 0).x, y: point(el.fileNew, 0.5, 1).y + 36 };
            if (lg && el.team) moveTo(el.team, parked, teamStart + 0.2, 1.8);
            t = teamEnd + 1.3;

            // ---- 2. "você" starts their next step ----
            if (lg) {
              t = termRow(0, t);
              t = termRow(1, t) + 0.2;
            }
            if (lg && el.you) {
              enter(el.you, { x: width * 0.58, y: height * 0.62 }, t);
              join(el.avYou, t);
              t = moveTo(el.you, point(el.newFileBtn), t + 0.15, 1);
              tl.set(present(el.newFileBtn), { attr: { "data-pressed": "true" } }, t);
              t = click(el.you, t);
              tl.set(present(el.newFileBtn), { attr: { "data-pressed": "false" } }, t + 0.1);
            } else {
              join(el.avYou, t);
            }
            if (md) {
              tl.set(present(el.fileCode, el.fileTeam), { attr: { "data-active": "false" } }, t);
              tl.set(present(el.fileNew), { attr: { "data-active": "true" } }, t);
              tl.to(present(el.fileNew), { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" }, t);
              t = type(el.fileNewName, t + 0.1, RENAME) + 0.15;
            }
            tl.to(present(el.tabNew), { autoAlpha: 1, x: 0, duration: 0.3, ease: "power2.out" }, t);
            open(el.fileNew, el.tabNew, el.docNext, t);
            t += 0.4;
            if (lg) t = moveTo(el.you, { x: textX + 6, y: lineY(0) + 6 }, t, 0.6);

            // Meanwhile "equipe" opens the canais folder.
            if (lg && el.team && el.folder) {
              let at = t + 0.6;
              at = moveTo(el.team, point(el.folder, 0.32, 0.5), at, 1.1);
              tl.set(el.folder, { attr: { "data-active": "true" } }, at);
              at = click(el.team, at);
              tl.set(el.folder, { attr: { "data-open": "true" } }, at);
              tl.set(present(el.folderKids), { display: "block" }, at);
              tl.to(el.folderItems, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.09, ease: "power2.out" }, at);
              tl.set(el.folder, { attr: { "data-active": "false" } }, at + 1);
              // ...and heads off.
              moveTo(el.team, { x: parked.x + 30, y: height + 40 }, at + 1.5, 1.3);
              tl.to(el.team, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, at + 2.4);
            }

            // ---- Writing the plan ----
            for (let i = 0; i < replyLine; i++) {
              if (i > 0) hideCaret(i - 1, t);
              t = typeLine(i, t);
              showPreviewItem(i, t);
              if (i === 0) {
                if (xl && el.preview) {
                  tl.to(el.preview, { autoAlpha: 1, xPercent: 0, rotate: 0, duration: 0.8, ease: "expo.out" }, t - 0.1);
                }
                if (lg) {
                  // Hand off the keyboard: the mouse drifts out of the way.
                  moveTo(el.you, { x: textX + charWidth * 34, y: lineY(4) }, t + 0.1, 1.6);
                }
              }
              t += 0.18;
            }

            // ---- 3. "comunidade" joins, replies and ticks a task ----
            hideCaret(replyLine - 1, t);
            const reply = el.mdLines[replyLine];
            join(el.avCommunity, t);
            if (lg && el.community) {
              const target = { x: textX + 4, y: lineY(replyLine) + 6 };
              enter(el.community, { x: width + 24, y: target.y - 48 }, t);
              t = moveTo(el.community, target, t, 1.1);
            } else {
              t += 0.4;
            }
            t = typeLine(replyLine, t + 0.1);
            showPreviewItem(replyLine, t + 0.05);
            hideCaret(replyLine, t + 0.5);

            const checkIndex = el.checkLine ? el.mdLines.indexOf(el.checkLine) : -1;
            const checkSeg = el.checkLine?.querySelector<HTMLElement>("[data-seg]");
            if (checkIndex >= 0 && checkSeg) {
              if (lg && el.community) {
                // The space inside "- [ ]".
                t = moveTo(el.community, { x: textX + charWidth * 3.5, y: lineY(checkIndex) + 2 }, t + 0.2, 0.85);
                t = click(el.community, t - 0.05);
              } else {
                t += 0.5;
              }
              tl.set(checkSeg, { text: checkSeg.dataset.text?.replace("[ ]", "[x]") ?? "" }, t);
              tl.set(present(el.checkBox), { attr: { "data-done": "true" } }, t);
              t += 0.25;
              if (lg && el.community && reply) {
                moveTo(
                  el.community,
                  { x: textX + charWidth * (lineText(reply).length + 4), y: lineY(replyLine) + 20 },
                  t,
                  1,
                );
              }
            }
            t += 0.5;

            // ---- 4. "você" moves the preview aside, then ships it ----
            if (xl && el.you && el.preview && el.previewBar) {
              const grab = point(el.previewBar, 0.32, 0.5);
              t = moveTo(el.you, grab, t, 0.85);
              tl.to(el.you, { scale: 0.9, duration: 0.1, ease: "power2.out", transformOrigin: "3px 3px" }, t);
              const paneLeft = el.termPane ? point(el.termPane, 0, 0).x : width * 0.66;
              const longest = Math.max(...el.mdLines.map((line) => lineText(line).length));
              const left = Math.max(
                paneLeft - el.preview.offsetWidth - 24,
                textX + charWidth * longest + 20,
              );
              const dx = left - point(el.preview, 0, 0).x;
              const dy = -28;
              tl.to(el.preview, { x: dx, y: dy, duration: 0.95, ease: "power2.inOut" }, t + 0.12);
              tl.to(el.you, { x: grab.x - TIP + dx, y: grab.y - TIP + dy, duration: 0.95, ease: "power2.inOut" }, t + 0.12);
              t += 1.1;
              tl.to(el.you, { scale: 1, duration: 0.15, ease: "power2.out" }, t);
              t += 0.25;
            }
            if (lg) {
              if (el.termPane) {
                t = moveTo(el.you, point(el.termPane, 0.62, 0.72), t, 0.8);
                t = click(el.you, t) + 0.1;
              }
              for (let i = 2; i < el.termRows.length; i++) {
                const isCommand = el.termRows[i].querySelector("[data-type]") != null;
                t = termRow(i, isCommand && i > 2 ? t + 0.15 : t);
              }
            }

            // ---- 5. Hold, then fade back to the first frame ----
            t += 2.4;
            tl.to(
              [
                ...present(el.docNext, el.preview, el.tabNew, el.fileNew, el.termBody, el.folderKids),
                ...cursors,
                ...avatars,
              ],
              { autoAlpha: 0, duration: 0.45, ease: "power1.in" },
              t,
            );
            tl.to(present(el.docCode), { autoAlpha: 1, duration: 0.45, ease: "power1.out" }, t + 0.3);
            t += 0.8;
            initial.forEach(([targets, vars]) => tl.set(targets, vars, t));
            // The fade above left these hidden; initial state shows them again.
            tl.set(present(el.termBody, el.folderKids), { autoAlpha: 1 }, t);
            tl.to({}, { duration: 0.4 }, t);

            return tl;
          };

          let timeline: gsap.core.Timeline | undefined;
          let started = false;
          let inView = true;
          const sync = () => {
            if (timeline) timeline.paused(!(started && inView));
          };

          applyInitial();
          timeline = build();

          gsap.delayedCall(START_DELAY, () => {
            started = true;
            sync();
          });

          ScrollTrigger.create({
            trigger: host,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => {
              inView = self.isActive;
              sync();
            },
          });

          // Sizes changed (resize, fonts): restart the story with fresh geometry.
          const rebuild = () =>
            context.add(() => {
              timeline?.revert();
              applyInitial();
              timeline = build();
              sync();
            });
          ScrollTrigger.addEventListener("refresh", rebuild);

          return () => {
            ScrollTrigger.removeEventListener("refresh", rebuild);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: hostRef },
  );

  return (
    <div ref={hostRef} className="h-full">
      {children}
    </div>
  );
}
