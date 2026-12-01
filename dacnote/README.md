# Dacnote on Quartz 5

The site runs the upstream Quartz v5.4.2 release. The GitHub default branch
remains named `v4` so the content repository's existing `content-updated`
dispatch still reaches the Pages workflow. The workflow checks out
`PrideWood/quartz-content` into `content/` and builds with the Node version in
`.node-version`. Edit and publish notes from the source Obsidian vault.

For a local build with the published notes in `content/`:

```sh
npm ci
node quartz/bootstrap-cli.mjs plugin install
node quartz/bootstrap-cli.mjs build
```

The Dacnote layout is in `quartz.ts` and `dacnote/`. Quartz emits fingerprinted
CSS and JS. `legacyRedirects.ts` retains v4 note, directory, and nested tag URLs,
including the former News Reader location. The site disables v5 canonical
permalinks so the archived News Reader index stays in the archive.

## Fonts

`quartz/static/fonts/` contains self-hosted 400 and 600 weight WOFF2 subsets
of LXGW WenKai GB under the included SIL Open Font License. Regular and
medium TTFs from the prior site can be recovered from the v4 revision
`6fbe4bccc` in `quartz/static/fonts/`.

To refresh the subsets with characters from newer published notes, install
`fonttools[woff]` in a Python environment and run:

```sh
python scripts/build-wenkai.py /path/to/source-ttf /path/to/quartz-content .
```

This regenerates only the Dacnote WOFF2 files and their SCSS rules. New
characters outside the subsets use the device's fallback font until refresh.
