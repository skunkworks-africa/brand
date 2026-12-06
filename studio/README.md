# Skunkworks Brand Studio — frontend prototype

Custom React + TypeScript / Vite implementation, intended for Azure hosting. **Not deployed or production ready.**

## Local development

```bash
npm install
npm run dev
npm run build
```

The prototype supports regional theme selection, editable headline and local browser image preview. It does not upload files to a server, authenticate users, render exports, or use official corporate logo masters. Do not use it as a production reseller tool.

## Required next work
- Azure Static Web Apps hosting and Entra ID / External ID authentication.
- Isolated .NET Azure Functions backend, Azure SQL and private Blob Storage.
- Role and tenant authorisation, malware scanning, audit and approval workflow.
- Approved SVG logo integration and versioned design tokens from the parent brand repository.
- Azure infrastructure as code, CI/CD, tests and production acceptance.

See [architecture](../docs/BRAND-STUDIO-ARCHITECTURE.md).
