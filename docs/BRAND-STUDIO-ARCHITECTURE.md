# Skunkworks Brand Studio — Custom Azure Application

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
