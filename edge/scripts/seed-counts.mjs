// Keep the migration baseline for the rest of the site. Projects are authored independently.
export function expectedSeedCounts(sources) {
  const projects = sources.filter(source => source.source.path.split("/")[1] === "proyectos-profesionales");
  const pages = projects.flatMap(source => source.documents);
  return {
    sources: 415 + projects.length,
    documents: 415 + pages.length,
    searchable: 380 + pages.filter(page => page.searchable).length,
    canonicalRoutes: 415 + pages.length,
    aliasRoutes: 218 + pages.flatMap(page => page.routes.filter(route => route.kind === "alias")).length,
  };
}
