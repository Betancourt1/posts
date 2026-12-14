// Keep the migration baseline for the rest of the site. Projects are authored independently.
export function expectedSeedCounts(sources) {
  const projects = sources.filter(source => source.source.path.split("/")[1] === "proyectos-profesionales");
  const pages = projects.flatMap(source => source.documents);
  return {
    sources: 419 + projects.length,
    documents: 419 + pages.length,
    searchable: 383 + pages.filter(page => page.searchable).length,
    canonicalRoutes: 419 + pages.length,
    aliasRoutes: 218 + pages.flatMap(page => page.routes.filter(route => route.kind === "alias")).length,
  };
}
