import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import {
  CheckIcon,
  ChevronDownIcon,
  FileCodeIcon,
  FileJsonIcon,
  FilePlusIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  MousePointer2Icon,
  UserIcon,
} from "lucide-react";

import { heroWindow, teamContent } from "@/content/home";

type TokenKind =
  | "kw"
  | "str"
  | "fn"
  | "key"
  | "pun"
  | "com"
  | "md-h"
  | "quote"
  | "txt";
type Token = readonly [kind: TokenKind, text: string];

const TOKEN_CLASS: Record<TokenKind, string> = {
  kw: "tok-kw",
  str: "tok-str",
  fn: "tok-fn",
  key: "tok-key",
  pun: "tok-pun",
  com: "tok-com",
  "md-h": "tok-md-h",
  quote: "tok-quote",
  txt: "",
};

const FILE_ICON = {
  doc: FileTextIcon,
  code: FileCodeIcon,
  json: FileJsonIcon,
  folder: FolderIcon,
} as const;

const ICON = "size-3.5 shrink-0";
const STROKE = 1.75;

/**
 * Collaborator colors, all from the brand palette. Each person keeps one
 * color across their mouse pointer, text caret and avatar ring.
 */
const TONE = {
  sky: { bg: "bg-sky", text: "text-navy", fill: "fill-sky", border: "border-sky" },
  electric: { bg: "bg-electric", text: "text-off-white", fill: "fill-electric", border: "border-electric" },
  soft: { bg: "bg-electric-soft", text: "text-navy", fill: "fill-electric-soft", border: "border-electric-soft" },
  white: { bg: "bg-off-white", text: "text-navy", fill: "fill-off-white", border: "border-off-white" },
  deep: { bg: "bg-electric-deep", text: "text-off-white", fill: "fill-electric-deep", border: "border-electric-deep" },
} as const;
type Tone = keyof typeof TONE;
const STAFF_TONES: readonly Tone[] = ["electric", "white", "sky", "deep", "soft"];

/** The team, as it shows up in the window: equipe.json, carets, avatars. */
const staff = teamContent.members.flatMap((member, i) =>
  member.name
    ? [
        {
          name: member.name,
          firstName: member.name.split(" ")[0],
          photo: member.photo,
          avatar: "avatar" in member ? member.avatar : undefined,
          tone: STAFF_TONES[i % STAFF_TONES.length],
        },
      ]
    : [],
);

/** comunidade.ts, token by token. Built from the approved hero copy. */
const code: Token[][] = [
  [
    ["kw", "export const "],
    ["key", "comunidade"],
    ["pun", " = {"],
  ],
  [
    ["txt", "  "],
    ["key", "cidade"],
    ["pun", ": "],
    ["str", `"${heroWindow.city}"`],
    ["pun", ","],
  ],
  [
    ["txt", "  "],
    ["key", "pilares"],
    ["pun", ": ["],
  ],
  ...heroWindow.pillars.map(
    (pillar): Token[] => [
      ["txt", "    "],
      ["str", `"${pillar}"`],
      ["pun", ","],
    ],
  ),
  [["pun", "  ],"]],
  [["pun", "};"]],
  [],
  [["com", "// seu próximo passo"]],
  [
    ["key", "comunidade"],
    ["pun", "."],
    ["fn", "entrar"],
    ["pun", "("],
    ["str", '"você"'],
    ["pun", ");"],
  ],
];

/** equipe.json: one `"name": "staff"` row per member, each typed by its owner. */
const teamRows: Token[][] = staff.map((member, i) => [
  ["txt", "  "],
  ["key", `"${member.name}"`],
  ["pun", ": "],
  ["str", `"${heroWindow.team.role}"`],
  ...(i < staff.length - 1 ? [["pun", ","] as Token] : []),
]);

/** proximo-passo.md, typed during the story. The last line is the reply. */
const { nextStep } = heroWindow;
/** The task the community ticks off during the story. */
const CHECK_TASK = nextStep.tasks.findIndex((task) => !task.done);
const markdown: { by: "you" | "community"; task?: number; tokens: Token[] }[] = [
  { by: "you", tokens: [["md-h", `# ${nextStep.title}`]] },
  { by: "you", tokens: [] },
  ...nextStep.tasks.map((task, i) => ({
    by: "you" as const,
    task: i,
    tokens: [
      ["pun", `- [${task.done ? "x" : " "}] `],
      ["key", task.text],
    ] as Token[],
  })),
  { by: "you", tokens: [] },
  {
    by: "community",
    tokens: [
      ["pun", "> "],
      ["quote", nextStep.reply],
    ],
  },
];
const REPLY_LINE = markdown.length - 1;

/** `counter`: numbered by CSS, so rows inserted later keep the count right. */
function LineNumber({ n }: { n?: number }) {
  return (
    <span
      data-lineno
      className={
        "w-10 shrink-0 pr-4 text-right text-foreground/25 tabular-nums select-none md:w-14 md:pr-5 " +
        (n === undefined ? "before:content-[counter(line)]" : "")
      }
    >
      {n}
    </span>
  );
}

function Tokens({ tokens }: { tokens: Token[] }) {
  return tokens.map(([kind, text], j) => (
    <span key={j} data-seg data-text={text} className={TOKEN_CLASS[kind]}>
      {text}
    </span>
  ));
}

/** Text caret, hidden until the story types on its line; `flag` names its owner. */
function Caret({ tone, flag }: { tone: Tone; flag?: string }) {
  return (
    <span
      data-caret
      className={
        "invisible relative ml-px inline-block h-[1.15em] w-0.5 translate-y-[0.2em] opacity-0 " +
        TONE[tone].bg
      }
    >
      {flag && (
        <span
          className={
            "absolute top-1/2 left-1.5 -translate-y-1/2 rounded-[4px] px-1.5 font-sans text-[0.625rem] leading-4 font-semibold whitespace-nowrap " +
            TONE[tone].bg +
            " " +
            TONE[tone].text
          }
        >
          {flag}
        </span>
      )}
    </span>
  );
}

function Cursor({ id, label, tone }: { id: string; label: string; tone: Tone }) {
  const t = TONE[tone];
  return (
    <div
      data-cursor={id}
      className="pointer-events-none invisible absolute top-0 left-0 z-20 hidden opacity-0 lg:block"
    >
      <span
        data-ripple
        className={
          "absolute -top-1.5 -left-2 size-5 rounded-full border-2 opacity-0 " +
          t.border
        }
      />
      <MousePointer2Icon
        strokeWidth={1.5}
        className={
          "size-[1.125rem] text-off-white drop-shadow-[0_2px_4px_rgb(2_6_23/0.5)] " +
          t.fill
        }
      />
      <span
        className={
          "absolute top-4 left-3.5 rounded-full px-2 py-0.5 font-sans text-[0.6875rem] font-semibold whitespace-nowrap " +
          t.bg +
          " " +
          t.text
        }
      >
        {label}
      </span>
    </div>
  );
}

/** Presence avatar in the title bar, ringed in its owner's color. */
function Avatar({
  tone,
  children,
  ...data
}: {
  tone: Tone;
  children: ReactNode;
  "data-avatar": string;
}) {
  return (
    <span
      {...data}
      className={
        "-ml-1.5 block size-6 shrink-0 rounded-full p-[1.5px] ring-2 ring-navy " +
        TONE[tone].bg
      }
    >
      <span className="relative grid size-full place-items-center overflow-hidden rounded-full bg-midnight">
        {children}
      </span>
    </span>
  );
}

/**
 * Decorative editor window (the hero's "product shot"). Markup only:
 * <WindowDemo> plays the story through the `data-*` hooks. Without motion it
 * stays in this server-rendered state (comunidade.ts + full terminal).
 * Mobile shows the editor, md adds the explorer and presence avatars, lg the
 * terminal and cursors, xl the floating preview.
 */
export function HeroWindow() {
  return (
    <div
      data-demo-root
      className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-navy font-mono text-[0.75rem] text-foreground/60 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)] md:text-[0.8125rem]"
    >
      {/* Light catching the top edge. */}
      <span className="absolute inset-x-[15%] top-0 h-px bg-linear-to-r from-transparent via-sky/70 to-transparent" />

      {/* Title bar */}
      <div className="flex h-11 shrink-0 items-center gap-5 border-b border-foreground/8 px-4">
        <div className="flex shrink-0 gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        <div className="flex min-w-0 items-center gap-1 overflow-hidden">
          <Tab name={heroWindow.file} kind="code" data-tab="code" active />
          <Tab
            name={heroWindow.team.file}
            kind="json"
            data-tab="team"
            className="hidden sm:flex"
          />
          <Tab
            name={nextStep.file}
            kind="doc"
            data-tab="new"
            className="invisible opacity-0"
          />
        </div>

        {/* Who is in the file. Reversed, so people who join later come in on
            the left without moving the others. */}
        <div className="ml-auto hidden shrink-0 flex-row-reverse items-center pl-1.5 md:flex">
          {staff.map((member) => (
            <Avatar key={member.name} tone={member.tone} data-avatar="staff">
              {member.photo ? (
                <Image
                  src={member.photo.src}
                  alt=""
                  fill
                  sizes={`${Math.round(24 * (member.avatar?.zoom ?? 1))}px`}
                  className="object-cover"
                  style={{
                    objectPosition: member.avatar?.focus ?? "50% 30%",
                    transformOrigin: member.avatar?.focus ?? "50% 30%",
                    scale: member.avatar?.zoom ?? 1,
                  }}
                />
              ) : (
                <span className="font-sans text-[0.5625rem] font-semibold text-foreground/80">
                  {member.firstName[0]}
                </span>
              )}
            </Avatar>
          ))}
          <Avatar tone="sky" data-avatar="you">
            <UserIcon className="size-3 text-sky" strokeWidth={2.25} />
          </Avatar>
          <Avatar tone="electric" data-avatar="community">
            {/* The brand's hyphen. */}
            <span className="h-[2.5px] w-2.5 rounded-full bg-off-white" />
          </Avatar>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 md:grid-cols-[13rem_1fr] lg:grid-cols-[13rem_1fr_24rem]">
        {/* Explorer */}
        <div className="hidden border-r border-foreground/8 px-3 py-5 md:block">
          <div className="flex items-center justify-between pr-1 pl-2">
            <p className="text-[0.6875rem] tracking-[0.12em] text-foreground/40 uppercase">
              Explorador
            </p>
            <span
              data-newfile
              data-pressed="false"
              className="grid size-6 place-items-center rounded-md text-foreground/45 data-[pressed=true]:bg-foreground/12 data-[pressed=true]:text-foreground"
            >
              <FilePlusIcon className={ICON} strokeWidth={STROKE} />
            </span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 px-2 py-1 text-foreground/80">
            <ChevronDownIcon className={ICON} strokeWidth={STROKE} />
            {heroWindow.project}
          </p>
          <ul>
            {heroWindow.files.map((file) =>
              file.kind === "folder" ? (
                <Fragment key={file.name}>
                  <FileItem
                    name={file.name}
                    kind="folder"
                    data-folder=""
                    data-open="false"
                  />
                  <li data-folder-children className="hidden">
                    <ul>
                      {heroWindow.channelFiles.map((name) => (
                        <FileItem key={name} name={name} kind="doc" nested />
                      ))}
                    </ul>
                  </li>
                </Fragment>
              ) : (
                <FileItem
                  key={file.name}
                  name={file.name}
                  kind={file.kind}
                  active={file.name === heroWindow.file}
                  data-file={
                    file.name === heroWindow.file
                      ? "code"
                      : file.name === heroWindow.team.file
                        ? "team"
                        : undefined
                  }
                />
              ),
            )}
            <FileItem
              name={nextStep.file}
              kind="doc"
              data-file="new"
              className="invisible opacity-0"
            />
          </ul>
        </div>

        {/* Editor */}
        <div className="relative min-w-0 overflow-hidden">
          <ol data-doc="code" className="py-5 pr-4 leading-6 md:leading-7">
            {code.map((line, i) => (
              <li key={i} className="flex whitespace-pre">
                <LineNumber n={i + 1} />
                <span data-code>
                  {line.map(([kind, text], j) => (
                    <span key={j} className={TOKEN_CLASS[kind]}>
                      {text}
                    </span>
                  ))}
                  {i === code.length - 1 && (
                    <span className="ml-0.5 inline-block h-[1.15em] w-0.5 translate-y-[0.2em] bg-sky motion-safe:animate-caret" />
                  )}
                </span>
              </li>
            ))}
          </ol>

          {/* equipe.json: every member writes their own row at the same time. */}
          <ol
            data-doc="team"
            className="invisible absolute inset-0 py-5 pr-4 leading-6 opacity-0 [counter-reset:line] md:leading-7"
          >
            <li className="flex whitespace-pre [counter-increment:line]">
              <LineNumber />
              <span className="tok-pun">{"{"}</span>
            </li>
            {teamRows.map((tokens, i) => (
              <li
                key={i}
                data-team-row
                className="flex whitespace-pre [counter-increment:line]"
              >
                <LineNumber />
                <span>
                  <Tokens tokens={tokens} />
                  <Caret tone={staff[i].tone} flag={staff[i].firstName} />
                </span>
              </li>
            ))}
            <li className="flex whitespace-pre [counter-increment:line]">
              <LineNumber />
              <span className="tok-pun">{"}"}</span>
            </li>
          </ol>

          <ol
            data-doc="next"
            className="invisible absolute inset-0 py-5 pr-4 leading-6 opacity-0 md:leading-7"
          >
            {markdown.map((line, i) => (
              <li
                key={i}
                data-md-line
                data-check-line={line.task === CHECK_TASK ? "" : undefined}
                className="flex whitespace-pre"
              >
                <LineNumber n={i + 1} />
                <span>
                  <Tokens tokens={line.tokens} />
                  <Caret tone={line.by === "you" ? "sky" : "soft"} />
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Terminal */}
        <div
          data-term-pane
          className="hidden flex-col border-l border-foreground/8 bg-midnight/50 lg:flex"
        >
          <p className="flex h-10 shrink-0 items-center border-b border-foreground/8 px-5 text-[0.6875rem] tracking-[0.12em] text-foreground/40 uppercase">
            Terminal
          </p>
          <div
            data-term-body
            className="space-y-1.5 px-5 py-4 text-[0.75rem] leading-6"
          >
            {heroWindow.terminal.map((row, i) =>
              row.kind === "cmd" ? (
                <p
                  key={i}
                  data-term-row
                  className="whitespace-pre text-foreground/90"
                >
                  <span className="tok-str">$ </span>
                  <span data-type data-text={row.text}>
                    {row.text}
                  </span>
                  <span
                    data-cmd-caret
                    className="invisible inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] bg-foreground/60 opacity-0"
                  />
                </p>
              ) : (
                <p key={i} data-term-row className="text-foreground/50">
                  {row.text}
                </p>
              ),
            )}
            <p data-term-prompt className="whitespace-pre">
              <span className="tok-str">$ </span>
              <span className="inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] bg-foreground/60 motion-safe:animate-caret" />
            </p>
          </div>
        </div>
      </div>

      {/* Floating preview of proximo-passo.md (xl). */}
      <div
        data-preview
        className="invisible absolute top-16 right-6 z-10 hidden w-64 overflow-hidden rounded-xl border border-foreground/12 bg-navy/85 opacity-0 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06),0_24px_60px_-20px_rgb(2_6_23/0.9)] backdrop-blur-md xl:block"
      >
        <div
          data-preview-bar
          className="flex h-8 items-center justify-between border-b border-foreground/8 bg-foreground/4 px-3 text-[0.6875rem] text-foreground/50"
        >
          <span>Preview: {nextStep.file}</span>
          <span className="flex gap-1">
            <span className="size-2 rounded-full bg-foreground/15" />
            <span className="size-2 rounded-full bg-foreground/15" />
          </span>
        </div>
        <div className="space-y-3 p-4 font-sans">
          <p
            data-preview-item="0"
            className="text-[0.9375rem] font-semibold text-foreground"
          >
            {nextStep.title}
          </p>
          <ul className="space-y-2">
            {nextStep.tasks.map((task, i) => (
              <li
                key={task.text}
                data-preview-item={i + 2}
                className="flex items-center gap-2.5 text-[0.8125rem] text-foreground/80"
              >
                <span
                  data-check-box={i === CHECK_TASK ? "" : undefined}
                  data-done={task.done}
                  className="group grid size-3.5 shrink-0 place-items-center rounded-[4px] border border-foreground/30 transition-colors duration-200 data-[done=true]:border-sky data-[done=true]:bg-sky data-[done=true]:text-navy"
                >
                  <CheckIcon
                    className="invisible size-2.5 group-data-[done=true]:visible"
                    strokeWidth={3}
                  />
                </span>
                {task.text}
              </li>
            ))}
          </ul>
          <div
            data-preview-item={REPLY_LINE}
            className="border-l-2 border-electric-soft pl-3"
          >
            <p className="text-[0.6875rem] font-semibold text-electric-soft">
              {heroWindow.cursors.community}
            </p>
            <p className="text-[0.8125rem] text-foreground/80">
              {nextStep.reply}
            </p>
          </div>
        </div>
      </div>

      <Cursor id="team" label={heroWindow.cursors.team} tone="soft" />
      <Cursor id="you" label={heroWindow.cursors.you} tone="sky" />
      <Cursor id="community" label={heroWindow.cursors.community} tone="electric" />
    </div>
  );
}

type ItemProps = {
  name: string;
  kind: keyof typeof FILE_ICON;
  active?: boolean;
  nested?: boolean;
  className?: string;
  "data-tab"?: string;
  "data-file"?: string;
  "data-folder"?: string;
  "data-open"?: string;
};

function Tab({ name, kind, active = false, className = "", ...data }: ItemProps) {
  const Icon = FILE_ICON[kind];
  return (
    <span
      {...data}
      data-active={active}
      className={
        "group flex h-7 shrink-0 items-center gap-2 rounded-md px-3 data-[active=true]:bg-foreground/6 data-[active=true]:text-foreground/90 " +
        className
      }
    >
      <Icon
        className={ICON + " group-data-[active=true]:text-sky"}
        strokeWidth={STROKE}
      />
      {name}
    </span>
  );
}

function FileItem({
  name,
  kind,
  active = false,
  nested = false,
  className = "",
  ...data
}: ItemProps) {
  const Icon = FILE_ICON[kind];
  return (
    <li
      {...data}
      data-active={active}
      className={
        "group flex items-center gap-2 rounded-md py-1 pr-2 data-[active=true]:bg-foreground/6 data-[active=true]:text-foreground " +
        (nested ? "pl-12 " : "pl-7 ") +
        className
      }
    >
      {kind === "folder" ? (
        <>
          <FolderIcon
            className={ICON + " group-data-[open=true]:hidden"}
            strokeWidth={STROKE}
          />
          <FolderOpenIcon
            className={ICON + " hidden text-sky group-data-[open=true]:block"}
            strokeWidth={STROKE}
          />
        </>
      ) : (
        <Icon
          className={ICON + " group-data-[active=true]:text-sky"}
          strokeWidth={STROKE}
        />
      )}
      <span data-name data-text={name} className="truncate">
        {name}
      </span>
    </li>
  );
}
