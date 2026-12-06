# Schedula SEO implementation plan

## Goal

Increase qualified organic visits from students looking for help building class timetables, resolving schedule conflicts, and coordinating availability. Prioritize useful product discovery over raw traffic; rankings and traffic are not guaranteed.

## Current state

- The public site is a static landing page in `index.html`, shipped by `scripts/build-public.js` to Vercel.
- The landing page already has a title, description, canonical, Open Graph and Twitter tags, and a small interactive demo.
- `robots.txt` points to a sitemap that currently lists only `/schedula/index.html`.
- Application pages in `pages/` already declare `noindex, nofollow`; preserve that boundary for account and user-specific flows.
- Vercel redirects `/` and `/schedula` to `/schedula/index.html`, while the canonical and sitemap currently use the latter URL. Confirm the production hostname and preferred public URL before changing these references.
- There is no SEO-specific build validation, measurement plan, or public content hub in the current setup.

## Plan and order

### 1. Establish baseline and URL policy

1. Confirm the production hostname, preferred host (`www` or apex), and one canonical landing URL; align redirects, canonical, Open Graph URL, and sitemap to it.
2. Set up Google Search Console and Bing Webmaster Tools, verify ownership, submit the sitemap, and record current indexed URLs and search performance. Add analytics only with the project's privacy and consent requirements understood.
3. Record a baseline for organic clicks/impressions, branded vs non-branded queries, landing-page engagement, and account creation attributed to organic traffic. Track signups as the primary outcome.
4. Inspect the rendered production site and its response codes, robots directives, sitemap fetch, mobile usability, and Core Web Vitals before making changes.

### 2. Make crawl and index signals reliable

1. Keep the sitemap limited to canonical, public, indexable URLs; add a URL only when its page exists, returns successfully, and has distinct useful content.
2. Ensure all private, account, admin, and user-specific pages stay out of search results. Review `robots.txt` and page-level directives together: crawlers must be able to fetch a page to see its `noindex` directive. Do not expose private data to solve indexing issues.
3. Check that the production build includes current `robots.txt`, sitemap, metadata, and any future public content pages; `scripts/build-public.js` copies these files into `dist`.
4. Add a lightweight build-time SEO check for sitemap URLs and canonical URLs only if SEO metadata is changed often enough to justify maintaining it.

### 3. Improve the landing page for search intent

1. Choose a small set of real, relevant query themes from Search Console and keyword research, such as class schedule builder, college timetable planner, and schedule conflict checker. Validate wording against what students actually search; do not target every synonym on one page.
2. Rewrite the title, meta description, H1, and opening copy to plainly describe the product and primary audience. Keep the copy accurate to shipped functionality and avoid keyword stuffing.
3. Explain the differentiators with crawlable HTML text: add classes and meetings, detect conflicts, visualize the week, and share plans with a team. The interactive demo should remain usable without being the only source of product information.
4. Add descriptive, accessible labels and alt text for meaningful images; use a clear heading hierarchy and descriptive internal links to public pages.
5. Keep social preview metadata consistent with the final title, description, canonical URL, and a share image with dimensions that render well on common platforms.

### 4. Publish a small, useful public content set

Create only pages the team can keep accurate and genuinely helpful. Start with:

1. A feature/use-case page explaining how to build a conflict-free class timetable with Schedula.
2. A practical guide to comparing class schedules and finding shared meeting times, with examples and links into the product.
3. A concise FAQ covering supported scheduling workflows, sharing, privacy, and account requirements, with answers verified against the current product.

Each page should have a distinct search intent, original examples, one clear next step, a unique title and description, a self-referencing canonical, and internal links. Avoid thin near-duplicate pages for every keyword, fabricated reviews, and unmaintainable publishing volume. Add only published pages to the sitemap.

### 5. Improve page experience and trust

1. Measure mobile performance on the landing page and new public pages; prioritize oversized images, render-blocking assets, layout shifts, and unnecessary JavaScript based on measured impact.
2. Ensure content and core navigation are present in HTML and remain understandable when scripts fail or load slowly.
3. Publish accurate About/contact and privacy information where appropriate, and keep product claims, screenshots, and support links current.
4. Add structured data only when it truthfully describes visible content and a supported schema type. Validate it; do not add ratings or claims that are not actually present.

### 6. Earn relevant discovery and links

1. Share genuinely useful guides with student groups, academic advising communities, and relevant campus organizations where promotion is welcome.
2. Seek partnerships or mentions from relevant student resources through real product value; do not buy links, automate link placement, or mass-submit directories.
3. Repurpose original scheduling examples or research into shareable material only when the team can substantiate and maintain it.

### 7. Review and iterate

1. Check Search Console indexing and sitemap status after each release; investigate excluded public URLs and unexpected indexing of private routes.
2. Review query, page, and country/device performance monthly. Improve pages with impressions but weak click-through using accurate titles/snippets; improve pages with visits but weak signup conversion by clarifying the product and CTA.
3. Compare against the baseline after roughly 8–12 weeks, accounting for seasonality around academic terms. Expand content only where the data and user needs support it.

## Completion checklist

- One confirmed public canonical URL and consistent redirects, canonical tags, social URLs, and sitemap entries.
- Search Console and Bing Webmaster Tools verified, sitemap submitted, baseline saved.
- Public pages return successfully, have unique useful content and metadata, and appear in the sitemap; private pages remain excluded.
- Landing-page copy matches actual functionality and target search intent.
- Mobile performance and structured data (if any) checked on production.
- Organic signups and search visibility reviewed against baseline on a recurring cadence.

## Deferred

No blog/CMS migration, mass keyword landing pages, paid link-building, broad schema rollout, or guaranteed ranking targets. These add cost or risk before the site has search data and maintainable content capacity.
