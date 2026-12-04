try {
  const selected = localStorage.getItem('laravel-dart-theme');
  document.documentElement.dataset.theme = selected || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
} catch { /* Storage is optional. */ }
