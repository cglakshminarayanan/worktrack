// Inline script to set the theme class before paint, preventing a flash
// of the wrong theme on load. Rendered directly in the <head>.
export function ThemeScript() {
  const code = `
    (function() {
      try {
        var stored = localStorage.getItem('worktrack-theme');
        var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        if (theme === 'dark') document.documentElement.classList.add('dark');
      } catch (e) {}
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
