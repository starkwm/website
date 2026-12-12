# website

Hugo source for [stark.software](https://stark.software).

Hosts the landing page and documentation for Stark Software (`swm`, `skbd`, `sbar`, `sborders`, and `stags`).

## Requirements

- [Hugo](https://gohugo.io/) (pinned in [mise.toml](mise.toml))

## Development

Start a local preview server:

```sh
hugo server
```

Build the static site into `public/`:

```sh
hugo
```

Pushes to `main` build and deploy automatically to GitHub Pages via [.github/workflows/hugo.yml](.github/workflows/hugo.yml).

## Structure

- [content/](content/): Markdown pages for the home page and each project's documentation.
- [layouts/](layouts/): Hugo templates and partials.
- [static/](static/): static assets, stylesheets, and icons.
- [hugo.toml](hugo.toml): site configuration and navigation menus.

## License

BSD 3-Clause. See [LICENSE](LICENSE).
