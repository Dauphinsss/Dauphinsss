import type { APIRoute } from "astro";

const pages = [
  ["/", "/en"],
  ["/bebras", "/en/bebras"],
  ["/cupo", "/en/cupo"],
  ["/cv", "/en/cv"],
];

export const GET: APIRoute = ({ site }) => {
  const at = (path: string) => new URL(path, site).href;
  const entries = pages.flatMap(([es, en]) =>
    [es, en].map(
      (path) => `<url><loc>${at(path)}</loc>
<xhtml:link rel="alternate" hreflang="es" href="${at(es)}"/>
<xhtml:link rel="alternate" hreflang="en" href="${at(en)}"/></url>`,
    ),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
