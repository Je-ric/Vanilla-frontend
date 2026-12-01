# Frontend templates

Browse demos by purpose. Open a demo's HTML file to try it; most demos use `index.html`. Keep its CSS, JavaScript, and assets together when copying it.

| Folder | Contents |
| --- | --- |
| [components/](components/) | Authentication forms, buttons, cards, expandable content, form controls, navigation, and sliders |
| [effects/](effects/) | Animations, backgrounds, scrolling effects, and text effects |
| [widgets/](widgets/) | Clocks, calendars, a countdown, a stopwatch, counters, and small interactive utilities |
| [games/](games/) | Shape clicker and video quiz demos |
| [pages/](pages/) | Complete landing pages, birthday and gaming pages, technical documentation, and Soft UI Pro |
| [data/](data/) | Country reference data |
| [docs/](docs/) | Original collection reference and source links |

## Organization

- Folder names use lowercase words separated by hyphens.
- Each demo owns its supporting files. Website-specific components and assets stay inside their website's folder.
- Standalone HTML demos live directly in the relevant category. Existing filenames are preserved.
- Numbered folders and source collection wrappers (`00. List`, `Frontend-Mini-Projects-master`, and `TG`) were replaced with groups based on purpose.
- Repeated `wavytext` wrappers and the nested parallax slider wrappers were flattened.
- The original JavaScript collection README is preserved in [docs/html-css-javascript-projects.md](docs/html-css-javascript-projects.md).

## Examples

- [Moon login and registration](components/authentication/moon-login-register/index.html)
- [Product card with modal](components/cards/product-card-modal/index.html)
- [Parallax drag slider](components/sliders/parallax-drag-slider/index.html)
- [Smoke text appearing](effects/text/smoke-animation/appear.html)
- [Analog clock](widgets/analog_clock.html)
- [New Year countdown](widgets/new-year-countdown/index.html)
- [Gaming website](pages/gaming-website/index.html)

This organization preserves demo code and existing behavior. Some demos depend on external fonts, libraries, media, or APIs and need an internet connection.
