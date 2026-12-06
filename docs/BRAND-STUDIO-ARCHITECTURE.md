<div align="center">

# SKUNKWORKS · BRAND STUDIO

### Design once. Localise everywhere. Govern centrally.

**A custom-built creative workspace for Skunkworks members and authorised resellers.**

[![Architecture](https://img.shields.io/badge/Architecture-Azure%20%2B%20GitHub-24242b?style=for-the-badge)](https://learn.microsoft.com/azure/)
[![Design system](https://img.shields.io/badge/Brand-Design%20System-8A1538?style=for-the-badge)](https://brand.skunkworks.africa/)
![Status](https://img.shields.io/badge/Status-Concept%20%2F%20Not%20deployed-555?style=for-the-badge)

![Regional Brand Studio concept: Qatar, Australia and USA](assets/brand-studio-concept.svg)

**[Explore the design system](https://brand.skunkworks.africa/) · [Logo guidance](https://brand.skunkworks.africa/logos/) · [Navigation guidance](https://brand.skunkworks.africa/navigation/)**

</div>

> [!IMPORTANT]
> **Design concept, not a running application.** The illustration is a static preview. Animations, uploads, editor interactions and publishing are product requirements, not implemented features. GitHub Markdown supports diagrams and static illustrations; a functional interactive editor belongs in the future Azure-hosted application.

## The experience at a glance

| 01 · Upload | 02 · Compose | 03 · Localise | 04 · Review | 05 · Export |
|:--|:--|:--|:--|:--|
| Add images and approved reseller assets | Choose a governed template | Apply authorised regional tokens | Validate logo, accessibility and approvals | Generate traceable brand assets |
| File validation + scanning | Live canvas + locked master identity | Qatar maroon, Australia blue, USA red/blue | Role-aware review queue | PNG, WebP and PDF as supported |

### Product interaction storyboard

```mermaid
flowchart LR
  A["🔐 Sign in"] --> B["📤 Upload"]
  B --> C["🎛️ Brand canvas"]
  C --> D{"🌍 Select region"}
  D --> E["Qatar · Maroon"]
  D --> F["Australia · Blue"]
  D --> G["USA · Red / Blue"]
  E --> H["👁️ Responsive preview"]
  F --> H
  G --> H
  H --> I{"Approval needed?"}
  I -->|Yes| J["Brand review"]
  J --> K["📦 Export"]
  I -->|No| K
```

### Motion and interaction direction

| Surface | Proposed behaviour | Accessibility requirement |
|:--|:--|:--|
| Canvas | Smooth transition between region accents | Respect `prefers-reduced-motion` |
| Upload | Clear progress and scan states | Keyboard-operable upload and announcements |
| Templates | Subtle reveal on selection | Never depend on hover |
| Preview | Desktop/mobile, light/dark, language switches | Preserve focus and reading order |
| Approval | Status transitions and audit trail | Never convey status by colour alone |

### Azure application topology

```mermaid
flowchart TB
  U["Members · Resellers · Brand admins"] --> FE["React / TypeScript · Azure Static Web Apps"]
  FE --> ID["Microsoft Entra ID / External ID"]
  FE --> API[".NET isolated Azure Functions"]
  API --> DB[("Azure SQL · Tenant-scoped records")]
  API --> BL[("Private Blob Storage · Assets")]
  API --> Q["Queue / Service Bus · Render jobs"]
  Q --> WORK["Managed-identity render worker"]
  WORK --> BL
  API --> KV["Azure Key Vault"]
  API --> SHOP["Shopify Admin API · Optional commerce"]
  GIT["GitHub Actions · OIDC · CI/CD"] -.-> FE
  GIT -.-> API
```

---

## Technical specification

Status: architecture proposal; not deployed. Source of truth: https://brand.skunkworks.africa/

## Non-negotiable platform boundaries
- Custom source owned by Skunkworks; GitHub for version control, PR reviews, CI/CD.
- Microsoft Azure for app hosting, APIs, storage and database. Shopify integration only for commerce.
- No Base44 or other external app builders.
- Public brand documentation stays separate from the authenticated Studio.

## Roles and tenancy
- Group brand administrators: approve master assets, tokens, region configurations and templates.
- Regional managers: approve region-specific assets and translations.
- Members: create and export approved designs.
- Resellers: scoped to their own organisation and approved regions; cannot overwrite corporate masters.
- Enforce roles and organisation/region scoping on every API request, not only in the UI.

## MVP workflows
1. Sign in with Entra ID / External ID and select an authorised organisation and region.
2. Upload a permitted image or reseller logo; validate file type, size, dimensions and malware scanning before publication.
3. Select approved template and country theme; preserve official Skunkworks master mark.
4. Edit permitted text, layout, and imagery; preview desktop/mobile, light/dark and languages.
5. Render export on the server (PNG/WebP/PDF as supported); attach template version, regional token version and audit metadata.
6. Submit assets requiring approval; approved assets can be downloaded or published through a separate authorised action.
7. Shopify product/campaign integration via scoped API credentials stored in Key Vault; no credentials in the browser.

## Suggested technical architecture
- React + TypeScript frontend on Azure Static Web Apps.
- ASP.NET Core isolated Azure Functions API, with validation and tenant-aware authorisation.
- Azure Blob Storage: private original uploads and rendered exports; time-limited signed URLs.
- Azure SQL: organisations, memberships, regions, templates, assets, approvals and audit events.
- Azure Queue Storage or Service Bus for rendering and virus-scan workflow; worker uses managed identity.
- Azure Key Vault, Application Insights, Azure Monitor; GitHub Actions OIDC federation for deployments.
- Shopify Admin API integration server-side with minimal scopes and webhook verification.
- Separate dev/staging/production environments; no production deployment until acceptance.

## Regional theme configuration (proposed; requires brand approval)
- QAT: maroon #8A1538, white, near-black; approved Maroon Prestige 45/45/10 composition.
- AUS: blue, white.
- USA: red, blue, white.
- ZAF: green, gold.
- NAM: blue, green.
- PRT: green, red.
These are accent directions, not replacements for canonical semantic colours. All combinations require WCAG contrast checks and approved artwork.

## Design-system contract
- Consume versioned tokens, approved master SVGs, navigation and footer guidance from this repository.
- Do not upscale low-resolution navigation logos; preserve SVG proportions and clear space.
- Separate globally locked identity elements from region-editable assets.
- Render imagery with the same architectural visual language, varying only approved regional lighting/accent treatment.

## Data entities
Organisation, UserMembership, RegionTheme, Template, TemplateVersion, Asset, AssetVersion, Approval, ExportJob, AuditEvent, ShopifyConnection.

## Security and acceptance
- Entra authentication, least privilege, organisation-level row isolation, upload scanning and private-by-default storage.
- Reject cross-tenant reads/writes, unsafe file formats and unapproved logos.
- Automated unit/integration/e2e and accessibility tests, mobile preview, contrast checks, export fidelity tests.
- Record upload consent, retention/deletion policy, and POPIA/GDPR considerations where applicable.
- CI blocks merges on failed tests, dependency alerts, secret scanning or generated-token drift.

## Delivery sequence
1. Validate product scope and identity/tenant model.
2. Scaffold app repository and Azure IaC; staging only.
3. Implement sign-in, region/theme selection and approved template library.
4. Implement uploads, editing, previews and server-side exports.
5. Add approval workflow, audit logs, reseller isolation and Shopify integration.
6. Pilot with Qatar and one reseller; expand to other regions after acceptance.
