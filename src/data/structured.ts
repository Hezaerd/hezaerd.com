import { education, site } from "./site.ts";

/**
 * schema.org data for the home page: a profile page about one person. Search engines and AI
 * assistants read it to tie the name, role, links and work together as one entity.
 */
export function profileJsonLd(): string {
  const person = {
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: site.name,
    url: `${site.url}/`,
    image: `${site.url}/og.png`,
    email: `mailto:${site.email}`,
    jobTitle: "Game Developer",
    description: site.description,
    homeLocation: { "@type": "Place", name: "Martinique" },
    worksFor: { "@type": "Organization", name: "Trio Forge" },
    alumniOf: [...new Set(education.map(({ org }) => org.replace(/ (Paris|Montreal)$/, "")))].map((name) => ({
      "@type": "CollegeOrUniversity",
      name,
    })),
    knowsAbout: site.stack.flatMap(({ items }) => items),
    sameAs: site.links.map(({ href }) => href),
  };
  const graph = [
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#page`,
      url: `${site.url}/`,
      name: site.title,
      description: site.description,
      mainEntity: { "@id": person["@id"] },
    },
    person,
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: `${site.url}/`,
      name: site.name,
      publisher: { "@id": person["@id"] },
    },
  ];
  // `<` can't close the script tag early once escaped.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
