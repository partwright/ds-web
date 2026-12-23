# ds-web

A design system for static, server-rendered pages: themes in TOML compiled to CSS custom properties,
Svelte components rendered on the server with no hydration, page templates that turn a document
(JSON, TOML or a JS module) into one self-contained HTML file, a build-time syntax highlighter, and
a lint that fails a page for writing its own classes or colours. JavaScript typed by JSDoc, Node 22
or newer.

The style is Swiss typography crossed with a datasheet: one face, hairlines instead of cards, one
fill of accent, no shadows or gradients ([docs/philosophy.md](docs/philosophy.md)). Every theme
carries a day and a night scheme, and the build refuses a colour pair below its contrast floor
([docs/themes.md](docs/themes.md)). A Compose Multiplatform half generates its themes from the same
TOML through `ds tokens --kotlin`.

![The reference page in the mono theme](screenshots/mono-light-core.png)

## Use

From a release (`ds-web-X.Y.Z.tar.gz`, the renderer prebuilt; check it against `SHA256SUMS`):

```sh
tar -xzf ds-web-X.Y.Z.tar.gz && cd ds-web-X.Y.Z
npm ci --omit=dev --ignore-scripts
node bin/ds.js render console examples/console/console.json --out out/
```

From source: `npm ci` (which builds the renderer), then `./check.sh` for the gate and `./dist.sh`
for the static files. `ds-web-X.Y.Z-static.tar.gz` holds those built files, `ds.css`, `ds.js` and
`theme-*.css`, for a page that only links them.

- `ds render <template> <doc> --out DIR`: templates `reading` (a long explainer), `story` (laid-out
  pages), `console` (an operator's page of readouts, forms and tables), `chrome`, `index`, `door`,
  `shelf`. The same renderer is `import('@partwright/design-system/render')`.
- `ds tokens`: validate the themes; `--out DIR` writes the sheets, `--themes DIR` adds your own.
- `ds lint <dir>`: the consumer rule, for your pages.

[docs/consuming.md](docs/consuming.md) has the two ways a project builds on it and the rule it
accepts; [docs/architecture.md](docs/architecture.md) the layout;
[docs/releasing.md](docs/releasing.md) what a release holds.

## Licence

Apache-2.0 ([LICENSE](LICENSE)). Inter and JetBrains Mono ship under the SIL Open Font License, and
the Catppuccin theme maps that palette's MIT-licensed colours ([NOTICE](NOTICE)).
