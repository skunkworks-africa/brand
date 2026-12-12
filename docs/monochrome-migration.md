# Group monochrome-first migration (review candidate)

Source: b6526c5054cf21eda3d8eebcf4be963c507b61b0 (Qatar PR #29). The existing semantic theme is already monochrome; this correction establishes explicit Group neutrals and a functional link role, supersedes decorative navy/blue guidance, and changes prompt generation. The former Group and Academy primitives remain byte-for-byte compatible; migrate their usage, not their raw values. The version label remains 1.0.0 pending release approval; publish a new pinned snapshot and migration notice before downstream rollout. No automatic adoption or deployment is authorised.

## Required mapping

| Old usage | New usage |
| --- | --- |
| Navy/blue hero, header, footer, gradient, panel or CTA | `--sk-bg` / `--sk-surface`, or fixed Carbon/Charcoal + White for intentional inverse sections; paired `--sk-action` / `--sk-on-action` |
| Cool off-white / steel grey | `--sk-surface` / `--sk-border`; Warm White / Warm Gray for fixed brand compositions |
| Blue link or focus | Underlined `--sk-link` on matching theme surface, `--sk-focus`; verify contrast |
| Orange decorative emphasis | Neutral hierarchy; approved regional/campaign artwork only; keep functional status roles and labels |
| Approved Qatar profile | Keep all existing Qatar tokens and the 50/43/7 target, maximum 10% maroon; other documented regional accents remain opt-in |

## Downstream inventory and sequencing

| Priority | Consumer | Evidence / required change |
| --- | --- | --- |
| P0 | Group corporate `skunkworks-africa/www` | [Vendored navigation tokens](https://github.com/skunkworks-africa/www/blob/0ce22a1cc803c640919d7886f5164ce4bb15a2ad/assets/brand-navigation-tokens.css): update pinned snapshot after source approval; audit hero/WebGL, header/footer, mobile navigation, CTA, gradients and storefront links. |
| P0 | Academy Portal | [Legacy colours](https://github.com/skunkworks-academy/portal/blob/e90222a68331611fd165cf9e29557102be32ff7f/src/assets/brand-colours.css), [theme](https://github.com/skunkworks-academy/portal/blob/e90222a68331611fd165cf9e29557102be32ff7f/src/academy-brand-theme.css): blue primary actions, orange focus, tinted dark surfaces; migrate shared theme, jobs, student/staff shells; retain session/roles. |
| P0 | Academy Learn | [Custom CSS](https://github.com/skunkworks-academy/learn/blob/ed1abce28434e0a5cbbd851947f9d16bc1976689/src/css/custom.css): remove decorative blue/orange radial gradients; separate Docusaurus functional link roles from structural roles; audit dark surfaces and focus. |
| P1 | Academy www/catalogue | [Existing governance validator](https://github.com/skunkworks-academy/www/blob/9c65d3093e5ca033f390977f69e7e1f752458275/scripts/validate-theme-conformance.mjs), [learning styles](https://github.com/skunkworks-academy/www/blob/9c65d3093e5ca033f390977f69e7e1f752458275/assets/academy-learning-design.css): update validator and templates, then audit static course pages, publisher and prompt subdomain; preserve routes and course progress. |
| P1 | Qatar corporate / Shopify | Keep approved Qatar palette, neutral structure and maroon cap. Confirm RTL/English, partner artwork and product/commerce controls. No regional recolouring; inspect installed theme before changes. |
| P1 | Namibia corporate | Preserve approved local accent; verify documented values and scope before mapping. Test shared header/footer; do not infer colours from flag. |
| P1 | Group Shopify and country stores | Inventory live/draft theme settings, Liquid/CSS sections, presets, image wells and checkout boundaries. Use theme preview and contrast checks; no catalogue, pricing or live theme changes. |
| P2 | Digital, Connect, ZERO, Cloud, Skunky, other country sites and Academy satellites | Inventory repos and vendor snapshots; audit raw hex, aliases, framework token overrides, gradient/background/image overlays; preserve product-specific approved accents and accessibility. |
| P2 | Brand assets, courseware and AI prompts | Update templates, examples, brand integrations and cached prompts; do not recolour existing approved artwork. |

Only named source files with links were confirmed by code search/read; other properties require repository/theme inventory. The reusable `.github/workflows/brand-pilot.yml` pins a SHA-256 of a vendored token snapshot. Do not change the pin in isolation: approve the new versioned snapshot and coordinate pin/path updates with consumers after review.

## Acceptance and rollback

Run npm ci --ignore-scripts, npm run build, npm run check, git diff --exit-code after committing outputs, and npm test with Chromium. Check keyboard navigation, focus, required boundaries (3:1), normal text (4.5:1), large text (3:1), forced colours, both explicit themes and OS fallback, mobile/desktop and Qatar RTL. Test computed backgrounds including gradients, not only grep: reject unapproved chromatic fills on structural selectors while allowing accessible functional colours, approved regional accents, photography and logos. Do not blanket-replace all blue hex values. Audit fallback tokens, stale assets, theme storage and cache invalidation.

Roll out source first, then one downstream draft PR per shared shell/theme, validate previews, then cascade to derived sites. Keep previous pinned token files/theme versions and rollback by reverting the relevant release PR or restoring the previous theme version. No downstream changes, merge or publication are part of this correction.
