# BSML requirement builder

Interactive requirements site for the BSML Ops Hub PoC. BSML (client) and the
provider answer one shared question bank, and both can click through a live
demo of the Ops Hub flows. All UI is in Bahasa Indonesia with an ID | EN toggle.

## What is in it

- **Beranda / Home**: progress per module, what each side still owes, recent activity.
- **Tanya jawab / Q&A**: 32 seed questions in 7 modules, taken from the open
  assumptions in the architecture doc and the wireframe flows. Each side can
  answer, comment, propose a numeric value, and agree. A question becomes
  *Disepakati* (agreed) when both sides agree after the latest answer; a new
  answer or *Buka lagi* resets it. Either side can add questions. Everything is
  an append-only entry, so the thread is also the audit trail. Export to Markdown.
- **Demo langsung / Live demo**: two end-to-end flows on tablet, laptop and
  phone mock-ups, with a simulated clock and audit trail.
  - *Pengadaan*: requisition (offline save) → RFQ → quotes → compare → PO
    approval routed by amount → PO → DO upload → receipt → proof of
    installation (with overdue and hold rules) → 3-way match → HAF export.
  - *BBM*: bunker plan → approval → BDN → soundings → short-receipt check →
    noon reports → deviation vs expected with engine-sensor overlay →
    investigate flags → cockpit → HAF reconciliation.
  - Thresholds (PO approval limit, min quotes, proof days, hold days, 1% bunker
    short receipt, 5% daily variance) are read from the Q&A answers, so the
    demo changes as soon as a value is proposed or agreed.

Seed questions live in `src/data/questions.ts`. Keep ids stable once answers exist.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Storage modes

- **Local (default)**: no setup. Answers are saved in the browser's
  localStorage; other tabs in the same browser update live. Good for trying it
  out, not for sharing.
- **Shared (Supabase)**: run `supabase/schema.sql` in a Supabase project, then
  set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`).
  Both sides then see the same answers live via Supabase Realtime.

The PoC policy lets anyone with the link read and append (no edits or
deletes). Add Supabase Auth before real client data goes in.

## Deploy

**Netlify**: `netlify.toml` sets the build command (`npm run build`) and publish folder (`dist`). For a manual drag-and-drop deploy, drop the built `dist/` folder, not the repo. Add the Supabase variables under Site configuration › Environment variables for shared mode.

**GitHub Pages**: `.github/workflows/pages.yml` builds and deploys to GitHub Pages on push to
`main`. Set the two Supabase values as repository variables to enable shared
mode. The build uses relative paths, so `dist/` also works on S3 or any static host.

## Stack

Vite, React 19, TypeScript, plain CSS with the BSML theme tokens
(navy #16296A, royal blue #3463FF, gold #DFC262; Oswald + Source Sans 3).
