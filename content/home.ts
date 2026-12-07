/** Editable homepage copy (pt-BR). Join-CTA destinations come from config/site.ts. */

import type { EventPhoto, TeamMember } from "@/types";

export const heroContent = {
  /**
   * Segments of the single <h1>. `emphasis` renders in the accent color;
   * `breakAfter` forces the line break on large screens (two-line headline).
   */
  headline: [
    { text: "Seu próximo passo na tecnologia", breakAfter: true },
    { text: "começa em " },
    { text: "comunidade.", emphasis: true },
  ],
  description:
    "Um espaço para aprender, compartilhar experiências, criar conexões e construir novas oportunidades no universo da tecnologia.",
  primaryCtaLabel: "Faça parte da Hyphen",
  secondaryCta: { label: "Conheça a comunidade", href: "#sobre" },
} as const;

/**
 * "Sobre" section. Facts come from the community's own brief (origin among
 * Transforme-se / Senac PE students, what it does, its core belief). No
 * numbers, names or dates.
 */
export const aboutContent = {
  /** Two-tone heading: the second line renders muted. */
  heading: ["Começou compartilhando eventos.", "Virou comunidade."],
  story:
    "A Hyphen surgiu entre estudantes do Transforme-se, programa do Senac PE, na região de Recife, como um jeito de compartilhar eventos de tecnologia. Cresceu e virou uma comunidade que acolhe jovens talentos e pessoas em transição de carreira.",
  /** What the community does. `icon` maps to a lucide icon in the component. */
  pillars: [
    {
      icon: "talks",
      title: "Palestras e workshops",
      text: "Encontros para aprender na prática e ouvir quem já trilhou o caminho.",
    },
    {
      icon: "events",
      title: "Presença em eventos",
      text: "A gente vai aos eventos de tecnologia da região e leva a comunidade junto.",
    },
    {
      icon: "hackathons",
      title: "Hackathons e oportunidades",
      text: "Hackathons, ideathons e oportunidades divulgados para todo mundo.",
    },
    {
      icon: "calls",
      title: "Calls no Discord",
      text: "Calls de estudo e de código para ninguém aprender sozinho.",
    },
  ],
  belief: {
    statement: "Eventos abrem portas.",
    text: "Principalmente para quem está começando ou mudando de carreira. Por isso a gente divulga, incentiva e vai junto.",
  },
} as const;

/**
 * "Comunidade" section: copy above the globe. The tone is ambition, not
 * presence: the community started in Recife and wants to reach the world.
 * Pulses leave Recife for `destinations` (aspirational, unlabeled; they do
 * not claim members there).
 */
export const communityContent = {
  /** Two-tone heading: the second line renders muted. */
  heading: ["Começamos no Recife.", "O próximo passo é o mundo."],
  text: "A Hyphen nasceu na região de Recife e quer ir cada vez mais longe: mais cidades, mais eventos e mais gente abrindo portas na tecnologia.",
  origin: {
    id: "recife",
    /** [lat, lon] */
    location: [-8.0476, -34.877],
    label: "Recife, PE",
    note: "onde tudo começou",
  },
  /** [lat, lon] where the pulses from Recife land. All within ~95 degrees
   * of Recife: the globe draws longer routes through itself. */
  destinations: [
    [-23.55, -46.63], // São Paulo
    [-34.6, -58.38], // Buenos Aires
    [4.71, -74.07], // Bogotá
    [19.43, -99.13], // Cidade do México
    [37.77, -122.42], // São Francisco
    [40.71, -74.01], // Nova York
    [43.65, -79.38], // Toronto
    [38.72, -9.14], // Lisboa
    [51.51, -0.13], // Londres
    [52.52, 13.4], // Berlim
    [6.52, 3.38], // Lagos
    [-33.92, 18.42], // Cidade do Cabo
    [25.2, 55.27], // Dubai
  ],
} as const;

/**
 * "Equipe" section. Photos live in public/members. `focus`/`zoom` frame each
 * photo in the card (faces around the upper third); `avatar` frames the face
 * in the small round avatars of the hero window.
 * TODO: confirm roles.
 */
export const teamContent = {
  /** Two-tone heading: the second line renders muted. */
  heading: ["Quem faz a Hyphen acontecer.", "Gente da comunidade."],
  text: "A equipe organiza palestras e workshops, divulga eventos e oportunidades e puxa as calls no Discord.",
  /** Card for a member whose details are still to come. */
  upcoming: { name: "Em breve", role: "Mais um membro chegando" },
  members: [
    {
      name: "Caio C.",
      role: "Equipe Hyphen",
      photo: { src: "/members/caioc.jpg", focus: "53% 46%", zoom: 2.6 },
      avatar: { focus: "53% 42%", zoom: 4 },
      linkedin: "https://www.linkedin.com/in/caioccesar/",
    },
    {
      name: "Dacy M.",
      role: "Equipe Hyphen",
      photo: { src: "/members/dacym.jpg", focus: "50% 27%", zoom: 1 },
      avatar: { focus: "74% 33%", zoom: 1.4 },
      linkedin: "https://www.linkedin.com/in/dacyrrose-melo/",
    },
    {
      name: "Evellyn A.",
      role: "Equipe Hyphen",
      photo: { src: "/members/evellyna.jpg", focus: "57% 56%", zoom: 2.8 },
      avatar: { focus: "56% 50%", zoom: 6.5 },
      linkedin: "https://www.linkedin.com/in/evellynam%C3%A9lia/",
    },
    {
      name: "Lucas L.",
      role: "Equipe Hyphen",
      photo: { src: "/members/lucasl.jpg", focus: "100% 78%", zoom: 1.3 },
      avatar: { focus: "100% 46%", zoom: 1.4 },
      linkedin: "https://www.linkedin.com/in/lucas-andrade21/",
    },
    {
      name: "Bruno O.",
      role: "Equipe Hyphen",
      photo: { src: "/members/brunoo.jpg", focus: "67% 53%", zoom: 2.4 },
      avatar: { focus: "63% 48%", zoom: 4.2 },
      linkedin: "https://www.linkedin.com/in/bruno-oliveira-056923248/",
    },
  ] satisfies TeamMember[],
} as const;

/** Event names, as the photos' chips show them (one per folder in public/events). */
const EVENT = {
  core: "Hyphen Core",
  recnplay: "REC'n'Play",
  techwoman: "Tech Woman",
  devfest: "DevFest Recife",
  bits: "Bits & Charts",
  oficinas: "Oficinas",
} as const;

/**
 * "Eventos" section: a mosaic of event photos (public/events, one folder per
 * event) that opens a gallery with all of them. `photos` is the gallery order;
 * `mosaic` picks the photos for the mosaic's slots, in slot order (see
 * components/events/event-gallery.tsx). `focus` keeps faces in view where a
 * slot crops the photo.
 */
export const eventsContent = {
  /** The second word renders highlighted. */
  heading: ["Nossos", "eventos."],
  text: "Momentos que conectam, ideias que inspiram.",
  more: "Ver mais fotos",
  gallery: {
    title: "Fotos dos eventos",
    description: "Use as setas do teclado ou deslize para ver as outras fotos.",
    previous: "Foto anterior",
    next: "Próxima foto",
    close: "Fechar galeria",
  },
  photos: [
    {
      id: "core",
      src: "/events/hyphen core.jpg",
      event: EVENT.core,
      alt: "Caio, Dacy e Evellyn abraçados e sorrindo, em foto preto e branco",
      focus: "50% 40%",
    },
    {
      id: "recnplay-palestra",
      src: "/events/recnplay/49324572-230a-490d-bea3-a67aaacc01c5.jpg",
      event: EVENT.recnplay,
      alt: "Evellyn fala ao microfone diante de uma parede com a marca do Porto Digital",
      focus: "68% 40%",
    },
    {
      id: "recnplay-turma",
      src: "/events/recnplay/c19b2350-26c0-4a97-9485-72e810d857fc.jpg",
      event: EVENT.recnplay,
      alt: "Evellyn, Bruno e amigos da comunidade posando na rua do REC'n'Play, um deles com máscara de Homem-Aranha",
      focus: "50% 45%",
    },
    {
      id: "recnplay-grupo",
      src: "/events/recnplay/48a76c64-0be6-4a93-a123-96e74cc5c931.jpg",
      event: EVENT.recnplay,
      alt: "Foto de grupo com dezenas de participantes sorrindo numa sala",
      focus: "50% 45%",
    },
    {
      id: "recnplay-oficina",
      src: "/events/recnplay/c26237e8-0e4b-43c0-a04a-2f9fc5855ce2.jpg",
      event: EVENT.recnplay,
      alt: "Oficina numa sala de computadores, com Evellyn ao microfone",
      focus: "50% 60%",
    },
    {
      id: "recnplay-louco",
      src: "/events/recnplay/c7e2b98f-6a9d-4b07-aad3-390959ea0248.jpg",
      event: EVENT.recnplay,
      alt: "Bruno, Evellyn e Caio no LOUCO, o Laboratório de Objetos Urbanos Conectados",
      focus: "50% 45%",
    },
    {
      id: "recnplay-plateia",
      src: "/events/recnplay/3b5bda04-8920-427c-8b97-c447c763b086.jpg",
      event: EVENT.recnplay,
      alt: "Participantes sentados às mesas de um espaço de eventos, acompanhando uma apresentação",
      focus: "50% 60%",
    },
    {
      id: "recnplay-selfie",
      src: "/events/recnplay/415dc54a-436c-4b2a-acb2-8a6b25aa7dc3.jpg",
      event: EVENT.recnplay,
      alt: "Selfie de Caio, Bruno e amigos da comunidade numa rua, fazendo sinal de positivo",
      focus: "50% 50%",
    },
    {
      id: "recnplay-pose",
      src: "/events/recnplay/e119de52-b65a-4c01-96f8-623eb81eb3d1.jpg",
      event: EVENT.recnplay,
      alt: "Caio e Evellyn fazendo o sinal de paz para a câmera",
      focus: "50% 50%",
    },
    {
      id: "techwoman-painel",
      src: "/events/techwoman/1230f1ff-3972-4ec8-9f4e-0fdf906a5409.jpg",
      event: EVENT.techwoman,
      alt: "Evellyn em frente ao painel do Tech Woman 2026",
      focus: "52% 50%",
    },
    {
      id: "techwoman-apoio",
      src: "/events/techwoman/6940f6ee-66e3-4ae4-8d97-643503b5771e.jpg",
      event: EVENT.techwoman,
      alt: "Evellyn e Dacy apontando para o painel de apoiadores do evento",
      focus: "50% 45%",
    },
    {
      id: "techwoman-trio",
      src: "/events/techwoman/aea088dd-81e7-45ed-8bef-3fa9098a1945.jpg",
      event: EVENT.techwoman,
      alt: "Evellyn e Dacy sorrindo ao lado de uma convidada do evento",
      focus: "50% 35%",
    },
    {
      id: "devfest-gdg",
      src: "/events/devfest/2f1f3d6b-a1d1-490d-9249-9e9553ffd4c7.jpg",
      event: EVENT.devfest,
      alt: "Evellyn abraçada a um organizador do GDG Recife",
      focus: "52% 40%",
    },
    {
      id: "devfest-selfie",
      src: "/events/devfest/43106a70-8d7a-4954-846a-27c952579e31.jpg",
      event: EVENT.devfest,
      alt: "Selfie de Dacy e Bruno no DevFest",
      focus: "50% 45%",
    },
    {
      id: "devfest-trio",
      src: "/events/devfest/63a8f66c-279a-4a97-ba3e-756ae4e01468.jpg",
      event: EVENT.devfest,
      alt: "Evellyn entre duas pessoas da organização do GDG Recife",
      focus: "50% 50%",
    },
    {
      id: "devfest-dupla",
      src: "/events/devfest/c1b291be-417d-482e-b0ff-2a615c209818.jpg",
      event: EVENT.devfest,
      alt: "Selfie de Evellyn e Bruno no DevFest",
      focus: "62% 45%",
    },
    {
      id: "bits",
      src: "/events/bits and charts/2c59f59e-43bf-4f1d-9ede-f68a26b246eb.jpg",
      event: EVENT.bits,
      alt: "Dacy, Bruno e Caio com o palestrante e participantes do Bits & Charts, diante de um telão",
      focus: "50% 40%",
    },
    {
      id: "oficinas",
      src: "/events/oficinas/0b84fddf-0575-4b59-b3c4-0b518321db1b.jpg",
      event: EVENT.oficinas,
      alt: "Selfie de Evellyn com Caio ao fundo, fazendo o sinal de paz",
      focus: "50% 40%",
    },
  ] satisfies EventPhoto[],
  /** Photos of the mosaic's slots, in slot order. */
  mosaic: [
    "core",
    "recnplay-palestra",
    "techwoman-painel",
    "recnplay-grupo",
    "devfest-gdg",
    "techwoman-apoio",
    "devfest-selfie",
    "bits",
    "recnplay-oficina",
  ],
} as const;

/**
 * "Canais" section: the community's three official channels (URLs in
 * config/social.ts). Flows straight into the footer.
 */
export const channelsContent = {
  /** Two-tone heading: the second line renders muted. */
  heading: ["Escolha por onde chegar.", "A Hyphen está nos três."],
  text: "Os canais oficiais da comunidade. Entre em um ou em todos.",
  channels: [
    {
      id: "whatsapp",
      name: "WhatsApp",
      description: "A comunidade no WhatsApp: eventos, hackathons e oportunidades.",
      action: "Entrar na comunidade",
    },
    {
      id: "instagram",
      name: "Instagram",
      description: "Novidades e registros dos encontros.",
      action: "Seguir @hyphencommunity",
    },
    {
      id: "discord",
      name: "Discord",
      description: "Onde acontecem as calls de estudo e de código.",
      action: "Entrar no servidor",
    },
  ],
  linktree: "Todos os links no Linktree",
} as const;

export const footerContent = {
  tagline: "Comunidade de tecnologia para quem está começando ou mudando de carreira.",
  navigationTitle: "Navegação",
  channelsTitle: "Canais",
  legal: "Hyphen Community. Feita em Recife, PE.",
  backToTop: "Voltar ao topo",
} as const;

/**
 * The decorative "editor" window under the hero copy. Illustration only
 * (hidden from assistive tech). It retells the headline as a small story:
 * the team fills equipe.json together (names from `teamContent`), you create
 * your "next step" file, the community replies and ticks a task, you ship it.
 * It makes no claims: no numbers or events.
 */
export const heroWindow = {
  project: "hyphen",
  file: "comunidade.ts",
  city: "Recife, PE",
  pillars: [
    "aprender",
    "compartilhar experiências",
    "criar conexões",
    "construir oportunidades",
  ],
  /** Explorer tree; mirrors the page's own sections. */
  files: [
    { name: "sobre.md", kind: "doc" },
    { name: "comunidade.ts", kind: "code" },
    { name: "equipe.json", kind: "json" },
    { name: "canais", kind: "folder" },
    { name: "README.md", kind: "doc" },
  ],
  /** Inside the "canais" folder; mirrors the Canais section. */
  channelFiles: ["discord.md", "instagram.md", "whatsapp.md"],
  /** Written live by every team member: `"<name>": "<role>"`. */
  team: { file: "equipe.json", role: "staff" },
  /** Typed during the story (desktop). Shown complete without motion. */
  terminal: [
    { kind: "cmd", text: "git checkout -b proximo-passo" },
    { kind: "out", text: "Switched to a new branch 'proximo-passo'" },
    { kind: "cmd", text: "git add proximo-passo.md" },
    { kind: "cmd", text: 'git commit -m "meu próximo passo"' },
    { kind: "out", text: "[proximo-passo 7c1e2a9] meu próximo passo" },
    { kind: "out", text: "1 file changed, 8 insertions(+)" },
    { kind: "cmd", text: "git push" },
    { kind: "out", text: "* [new branch] proximo-passo -> proximo-passo" },
  ],
  /** The file "você" creates and writes during the story. */
  nextStep: {
    file: "proximo-passo.md",
    title: "Meu próximo passo",
    tasks: [
      { text: "entrar na Hyphen", done: true },
      { text: "aprender junto", done: false },
      { text: "compartilhar o que eu sei", done: false },
      { text: "construir algo novo", done: false },
    ],
    /** Written by the second cursor. */
    reply: "conta com a gente nessa.",
  },
  cursors: { you: "você", community: "comunidade", team: "equipe" },
} as const;
