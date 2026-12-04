export const site = {
  title: 'Laravel Dart',
  version: '0.15.0-dev.1',
  repository: 'https://github.com/lavertia/laravel-dart-docs',
  framework: 'https://github.com/lavertia/laravel-dart-framework',
  starter: 'https://github.com/lavertia/laravel-dart',
  groups: [
    { title: 'Getting started', pages: [
      ['introduction', 'Introduction'], ['installation', 'Installation'],
      ['macos', 'macOS setup'], ['configuration', 'Configuration'],
      ['structure', 'Directory structure'], ['upgrade', 'Release & upgrade guide'],
    ] },
    { title: 'Core concepts', pages: [
      ['lifecycle', 'Request lifecycle'], ['routing', 'Routing'],
      ['middleware', 'Middleware'], ['requests', 'Requests & responses'],
      ['validation', 'Validation'], ['container', 'Service container'],
      ['providers', 'Service providers'], ['console', 'Console & generators'],
    ] },
    { title: 'Frontend', pages: [
      ['inertia', 'Inertia & React'], ['forms', 'Forms & validation'],
      ['broadcasting', 'WebSocket broadcasting'],
    ] },
    { title: 'Optional clients', pages: [
      ['optional-flutter', 'Flutter frontend'], ['dart-client', 'Dart API client'],
      ['contracts-codegen', 'Contracts & code generation'],
    ] },
    { title: 'Data', pages: [
      ['database', 'Database connections'], ['queries', 'Query builder'],
      ['migrations', 'Migrations & schema'], ['models', 'Models & repositories'],
      ['relationships', 'Relationships'], ['transactions', 'Transactions & concurrency'],
    ] },
    { title: 'Application services', pages: [
      ['authentication', 'Authentication'], ['authorization', 'Authorization'],
      ['sessions', 'Sessions & CSRF'], ['cache', 'Cache & Redis'],
      ['queues', 'Queues & jobs'], ['events', 'Events & workflows'],
      ['scheduling', 'Task scheduling'], ['storage', 'File storage'],
      ['mail', 'Mail & notifications'],
    ] },
    { title: 'Operate & ship', pages: [
      ['testing', 'Testing'], ['runtime', 'Workers & shutdown'],
      ['observability', 'Metrics & logs'], ['performance', 'Benchmarks'],
      ['security', 'Security model'], ['deployment', 'Deployment'],
      ['troubleshooting', 'Troubleshooting'],
    ] },
    { title: 'Reference', pages: [
      ['commands', 'Command cookbook'], ['prompts', 'AI prompt library'],
      ['support', 'Feature support'], ['contributing', 'Contributing'],
    ] },
  ],
};

export const pages = site.groups.flatMap(group =>
  group.pages.map(([slug, title]) => ({ slug, title, group: group.title })));

export function normalizeBase(value = '/') {
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(value)) {
    throw new Error('DOCS_BASE_PATH must be / or slash-delimited path segments, e.g. /dart/docs/.');
  }
  return value;
}

export function slugify(value) {
  return value.toLowerCase().replace(/<[^>]*>/g, '').replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
