# Post by networkluki

A small, dependency-free blog. Python renders every page to static HTML, and
GitHub Pages publishes the result at <https://blog.networkluki.com>.

Nothing runs in production: there is no server, no database and no admin login.
A post is a file in the repository, and publishing is a `git push`.

```
src/posts/<slug>.md          one text file per post
        |
        |  python build.py   renders with the page functions in app.py
        v
public/                      static HTML, the deploy artifact
        |
        |  git push to main  .github/workflows/pages.yml
        v
blog.networkluki.com
```

## Write a post

```bash
python manage.py new --title "Publishing from the shell" --category "Articles" \
    --excerpt "A short summary shown in the listing." --read-time "2 min" \
    --published 2026-10-09 --time 14:30 --content-file post.txt
```

`--category` must be **Articles** or **Changelog** — it decides which section
the post appears in (`/blog`, `/changelog`).

Run `python manage.py new` with no flags in a terminal and it asks for each
field; the body ends with a line containing only `.` or with Ctrl-D. The body can
also come from `--content` or from a pipe with `--content-file -`. `--slug`
overrides the slug derived from the title, `--published YYYY-MM-DD` backdates a
post, and `--time HH:MM` sets the publish time of day (24-hour, default: now).

Other commands:

```bash
python manage.py list                 # every post file, newest first
python manage.py show <slug>          # one post in full
python manage.py delete <slug> --yes  # remove a post file
```

`manage.py` only writes files in `src/posts`; it never overwrites an existing
post and exits with `1` on any validation or lookup error, so it is safe in
scripts.

### The file format

A post file can also be written by hand. The file name without `.md` is the
slug, so `src/posts/build-less-launch-faster.md` is served at
`/blog/build-less-launch-faster`.

```
---
title: Build less. Launch faster.
category: Articles
excerpt: Three simple questions that help you start smaller.
published: 2026-09-24
published_time: 14:30
read_time: 4 min
legacy_slugs: bygg-mindre-lanserar-snabbare
---

First paragraph.

Second paragraph.
```

| Field | Required | Limit | Notes |
|---|---|---|---|
| `title` | yes | 120 chars | |
| `category` | yes | 50 chars | `Articles` or `Changelog`; sets the section |
| `excerpt` | yes | 300 chars | listing and article summary; meta description unless `description` is set |
| `description` | no | 300 chars | SEO meta description, if it should differ from the excerpt |
| `published` | yes | — | `YYYY-MM-DD`; posts are sorted newest first |
| `published_time` | yes | — | `HH:MM` (24-hour); shown next to the date |
| `read_time` | yes | 20 chars | rendered as "4 min read" |
| `legacy_slugs` | no | — | comma separated; each becomes a redirect page |
| `image` | no | — | hero image file name, e.g. `my-post.webp`; see below |
| `image_alt` | no | 300 chars | alt text for the hero image (default: the title) |
| body | yes | 20000 chars | paragraphs separated by a blank line |

Bodies support a small Markdown subset (`mdrender.py`): `##` headings, `-`/`1.`
lists, `**bold**`, `*italic*`, allowlisted `[links](https://...)`, and figures.
A figure is a block whose first line is `![alt text](/static/img/posts/name.webp)`;
any further lines in the block become its caption, and the image opens in the
lightbox. Only files directly under `static/img/posts/` with a slug-style name are
embedded. All text is HTML-escaped before markup is added, so raw HTML in a post
appears literally rather than being interpreted. The file name must be lowercase letters, digits and dashes,
and no two posts may claim the same slug or legacy slug — the build fails
instead of publishing something ambiguous.

### Hero images

A post can show an 800×300 banner at the top. The image is produced once from a
photo you supply and committed to the repository; nothing runs at build time, so
the GitHub Pages build stays dependency-free.

The image tool uses [Pillow](https://pypi.org/project/pillow/), the project's
only third-party package, managed locally with
[uv](https://github.com/astral-sh/uv):

```bash
uv sync                                         # one-time: create .venv with Pillow
uv run python tools/make_hero.py photo.jpg my-post
```

`make_hero.py` cover-crops and resizes the photo to exactly 800×300, strips all
metadata (EXIF/GPS), and writes `static/img/heroes/my-post.webp`. It also writes
a full-size copy, `static/img/full/my-post.webp` (original aspect ratio, longest
edge at most 2400 px). Pass `--full original.png` when the banner was made from a
padded or edited source but the full-size view should show the original.

On the article page the banner links to the full-size copy (or to itself if
there is none). `static/lightbox.js` opens it centred over a dark backdrop with
zoom (wheel, buttons, double-click or double-tap, `+`/`-`/`0`, pinch) and
dragging when zoomed; Escape or a click on the backdrop closes it. Without
JavaScript the link just opens the image.

Then reference the image from the post's front matter and commit all three files:

```
---
title: My post
category: Articles
excerpt: ...
published: 2026-11-13
published_time: 14:30
read_time: 4 min
image: my-post.webp
---
```

The `image` value is a bare file name (lowercase letters, digits and dashes with
a `.webp`/`.png`/`.jpg`/`.jpeg` extension). Any path, directory or other
extension is rejected when the post is parsed, so a post file can only ever point
at `static/img/heroes/`.

## Preview before publishing

```bash
python build.py                                  # writes public/
python -m http.server 8000 --directory public    # exactly what Pages will serve
```

`python app.py` starts a preview server on <http://127.0.0.1:8000> instead. It
renders with the same functions as the build and reads `src/posts` on every
request, so edits show up on reload. It listens on localhost only and serves
`GET` and `HEAD` alone; it is a development tool, not a production server.

## Publish

```bash
git add src/posts/publishing-from-the-shell.md
git commit -m "Add a post about publishing from the shell"
git push
```

The push to `main` triggers `.github/workflows/pages.yml`, which runs the tests,
runs `build.py` and deploys `public/` to GitHub Pages. A failing test or an
invalid post file fails the workflow and leaves the live site untouched.

Repository settings → Pages → Source must be set to **GitHub Actions**. With the
older "Deploy from a branch" setting, Pages ignores this workflow and serves the
repository root instead.

## Test

```bash
python -m unittest discover -s tests -v
```

## Layout

| Path | Purpose |
|---|---|
| `src/posts/*.md` | the posts; the only content source |
| `content.py` | reads, validates and writes post files |
| `app.py` | page rendering and the local preview server |
| `build.py` | renders everything into `public/` |
| `manage.py` | command-line post management |
| `tools/make_hero.py` | local Pillow tool that makes 800×300 article hero images |
| `pyproject.toml`, `uv.lock` | the Pillow dev dependency for the hero tool (uv) |
| `templates/base.html` | page shell |
| `static/style.css` | styles, copied into the build |
| `static/img/heroes/` | committed hero images served at `/static/img/heroes/` |
| `static/img/full/` | full-size hero copies opened by the lightbox |
| `static/img/posts/` | in-article figure images (strip metadata before committing) |
| `static/lightbox.js` | the click-to-zoom image viewer for hero images |
| `CNAME` | custom domain, copied into the build |
| `tests/` | unittest suite |

`public/` is generated and git-ignored. `build.py` empties it on every run and
refuses to delete a directory it did not create unless `--force` is passed.

## What the static model gives up

* **No admin UI and no database.** Earlier versions published through a form at
  `/admin/new` backed by SQLite. Static hosting has no process to run that, so
  both were removed. Publishing is `manage.py` plus a commit.
* **No drafts.** Everything in `src/posts` is published on the next push. Keep
  unfinished posts on a branch.
* **Old URLs** keep working through generated redirect pages: `/ideer`,
  `/ideas` and `/blogg` point at `/blog`, and every `legacy_slugs` entry
  redirects to its post.
* **Pages serves over HTTPS** with the custom domain; enforce HTTPS in the
  repository's Pages settings.
