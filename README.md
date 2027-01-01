# Documentation of Nexum+

The documentation site of [Nexum+](https://github.com/rubtatex/nexum-plus), made with [VitePress](https://vitepress.dev).

| Folder         | Content                                       |
| -------------- | --------------------------------------------- |
| `guide`        | Installing and using Nexum+                   |
| `integrations` | One page per official integration             |
| `develop`      | Writing an integration, or a client of the API |
| `images`       | Banner and screenshots of the interface        |
| `scripts`      | What takes the screenshots again               |
| `.vitepress`   | Menus, colours, settings of the site          |

## Preview and build

Node 22 or later:

```sh
npm install
npm run dev      # preview, which follows each change
npm run build    # fails when a link inside the site leads nowhere
npm run preview  # shows what was built
```

## Publishing

`.github/workflows/pages.yml` builds and publishes to GitHub Pages at each push to `main`. In the settings of the
repository, *Pages > Source* must be *GitHub Actions*.

The site expects to be served under `/nexum-plus-docs/`. For another path, set the variable `DOCS_BASE` of the
repository (*Settings > Secrets and variables > Actions > Variables*): `/` for a domain of its own, `/<name>/` for a
repository with another name. Locally, it is the environment variable `DOCS_BASE`.
