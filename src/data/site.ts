export const site = {
  url: "https://hezaerd.com",
  name: "Hezaerd",
  title: "Hezaerd, Game Dev",
  description:
    "Hezaerd is a game developer from Martinique: full-time Roblox developer, founder of Trio Forge, and maker of small Windows tools and web apps.",
  role: "Game Dev",
  tagline: "Jack of all trades, master of none, but oftentimes better than a master of one.",
  locationLine: "From Martinique",
  email: "hezaerd@hezaerd.com",
  about: "Full-time Roblox developer and founder of Trio Forge.",
  stack: [
    { label: "Languages", items: ["C", "C++", "Rust", "TypeScript", "Java", "Lua(u)", "Python"] },
    { label: "Engines", items: ["Unity", "Unreal Engine", "Roblox Studio"] },
    { label: "Tools", items: ["Git", "Perforce", "Jira", "Trello", "Linear"] },
  ],
  apps: {
    intro: "Small Windows tools and web apps, built in the open.",
    docs: "https://apps.hezaerd.com",
    items: [
      { name: "Aperture", detail: "Screenshots, recording and text capture for Windows", href: "https://apps.hezaerd.com/aperture/introduction/" },
      { name: "Tide", detail: "A tray volume mixer, one slider per app", href: "https://apps.hezaerd.com/tide/introduction/" },
      { name: "Cozycal", detail: "A cozy, local-first study agenda", href: "https://apps.hezaerd.com/cozycal/introduction/" },
      { name: "Colibri", detail: "A shared chore planner", href: "https://apps.hezaerd.com/colibri/introduction/" },
    ],
  },
  links: [
    { label: "GitHub", href: "https://github.com/hezaerd" },
    { label: "Discord", href: "https://discord.com/users/225942632050720768" },
    { label: "Spotify", href: "https://open.spotify.com/user/31pzfqspsr5e4rwe3vwbs2wudeki" },
  ],
} as const;

export interface Role {
  title: string;
  org: string;
  period: string;
  detail?: string;
}

export const experience: Role[] = [
  {
    title: "Full-stack and game developer",
    org: "Hectiq",
    period: "2024, 4 months",
    detail: "Prototyped and built a Twitch extension and its game integration, working on my own.",
  },
  {
    title: "Game developer",
    org: "Vagabond",
    period: "2022, 2 months",
    detail: "Built a VR serious game about poverty.",
  },
];

export const education: Role[] = [
  { title: "Game Programming", org: "Isart Digital Paris", period: "2023 to 2025" },
  { title: "Game Engine Programming", org: "Isart Digital Montreal", period: "2021 to 2023" },
];
