# Spoil Deep Linking — Hosted Files (for the web/frontend team)

These files make `https://<domain>/spoil/<id>` **and
`https://<domain>/spoil-details/<id>`** links open the Spoilert app directly
when installed, and fall back to the app store when not.

> **Canonical URL: `/spoil/<id>/<descriptive-slug>`** (decided 2026-10-02, for SEO
> — the keyword sits in the URL). `/spoil/<id>` and `/spoil-details/<id>` both
> 301 to it.
>
> The slug costs the app nothing: `deepLinkTargetForUri` reads the id from the
> segment after `spoil` and discards the rest, so the shape works on
> **already-installed builds with no release**. It also means re-titling a spoil
> never breaks a link already shared.
>
> The id must stay its own segment directly after `/spoil/`. Putting it inside
> the slug (`/spoil/my-course-159`) breaks deep linking — the app has a
> digits-only guard so those fail quietly rather than opening a broken screen,
> but they will not open the app.
>
> `/spoil-details/*` still has to stay in the AASA: iOS decides from the AASA
> before making any HTTP request, so links of that shape already shared cannot be
> rescued by a redirect. See the note under section 3.
>
> As of 2026-10-02 production served **only** `/spoil/*` in the AASA — so iOS
> opened Safari for every `/spoil-details/<id>` link — and `/spoil/164` returned
> 200 with no spoil content, so links shared from the app showed a blank page.

There are **two environments**, hosted on two different domains:

| Environment | Website domain | App package / bundle |
|-------------|----------------|----------------------|
| Production  | `thespoilert.com` (and `www.thespoilert.com`) | Android `com.app.spoilert`, iOS `com.app.spoliert` |
| Staging/Dev | `spoilert-web-app-vercel.vercel.app` (website on Vercel; the API is the separate `spoilert.blinkersnigeria.com`) | Android `com.example.spoilert.staging`, `com.example.spoilert.dev`, iOS `com.app.spoliert` |

> **Android spells it `spoilert`, iOS spells it `spoliert`.** Both are correct and
> deliberate — check `applicationId` in `android/app/build.gradle` and
> `PRODUCT_BUNDLE_IDENTIFIER` in the Xcode project before "correcting" either.

## ⚠️ The one rule that matters

**Every domain listed in an `autoVerify` intent filter must carry `com.app.spoilert`** —
including the Vercel one. Both intent filters live in `android/app/src/main/AndroidManifest.xml`,
so the *production* build declares all three hosts and Android verifies all three against the
production package.

This is why `assetlinks.json` is **identical on every domain** and lists all three packages.
Do not split it per environment: publishing the staging-only file to `thespoilert.com` is
exactly what broke Play's domain verification once already (Play Console → "3 domains not
verified / Failed domain checks"), and it is invisible until Play complains.

If the Vercel intent filter is ever moved into flavor-specific manifests
(`android/app/src/development/`, `.../staging/`), the production app stops claiming that
domain and this rule can relax. Until then, one file, all domains.

## ⭐ Next.js (App Router) — exact file placement

The website is **Next.js (App Router)**. Use **route handlers**, not the
`public/` folder — `public/.well-known/...` is unreliable (dot-folder + the
extension-less AASA file ends up with the wrong `Content-Type`). Create these
**3 files** inside the `app/` directory:

```
app/
├── .well-known/
│   ├── assetlinks.json/
│   │   └── route.ts                     →  /.well-known/assetlinks.json
│   └── apple-app-site-association/
│       └── route.ts                     →  /.well-known/apple-app-site-association
└── spoil/
    └── [id]/
        └── page.tsx                     →  /spoil/<id>
```

Yes — the folder names literally contain dots (`assetlinks.json/`,
`apple-app-site-association/`); each holds a `route.ts`. That's the supported
Next.js way to serve these exact URLs with the right content type.

### 1. `app/.well-known/assetlinks.json/route.ts`
```ts
import { NextResponse } from "next/server";

// Return ALL THREE packages, on EVERY domain — see "The one rule that matters"
// above. This is a verbatim copy of
// deeplinks/<domain>/.well-known/assetlinks.json, which is identical for both
// domains; copy from there rather than hand-editing, so the two cannot drift.
export function GET() {
  return NextResponse.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.example.spoilert.staging",
        sha256_cert_fingerprints: [
          "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
          "EB:CE:31:C0:93:FD:4D:3C:57:42:F4:DB:76:9D:E0:37:55:D1:BB:6F:0C:4C:94:3A:54:C3:91:79:CF:80:80:45",
        ],
      },
    },
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.example.spoilert.dev",
        sha256_cert_fingerprints: [
          "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
          "EB:CE:31:C0:93:FD:4D:3C:57:42:F4:DB:76:9D:E0:37:55:D1:BB:6F:0C:4C:94:3A:54:C3:91:79:CF:80:80:45",
        ],
      },
    },
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.app.spoilert",
        sha256_cert_fingerprints: [
          // Play App Signing key — the one Play verifies against. Confirmed in
          // Play Console > Test and release > Setup > App integrity.
          "CC:62:5B:5B:50:26:31:A3:01:67:E5:02:64:2B:F2:8D:66:D9:4B:DA:CA:B8:6B:F9:B7:2A:42:8F:12:E8:FD:39",
          // Upload key (android/spoilert-keystore.jks, alias `spoilert`) so a
          // locally-signed release build verifies too. Optional for Play.
          "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
        ],
      },
    },
  ]);
}
```

### 2. `app/.well-known/apple-app-site-association/route.ts`
```ts
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    applinks: {
      details: [
        {
          appIDs: ["632C37QKZN.com.app.spoliert"],
          // BOTH shapes are required. The website's spoil page moved from
          // /spoil/<id> to /spoil-details/<id>; this file was not updated, so
          // iOS stopped claiming the links the website hands out and opened
          // Safari instead. Keep /spoil/* too: links of that shape are already
          // shared, and the app still emits them.
          components: [
            { "/": "/spoil/*", comment: "Spoil deep links (legacy route)" },
            { "/": "/spoil-details/*", comment: "Spoil deep links (current route)" },
            { "/": "/assessment", comment: "Public assessment links; id and token are query parameters" },
            { "/": "/assessment/*", comment: "Assessment take links" },
            { "/": "/asessment/accept", comment: "Private assessment invitation links (legacy spelling)" },
          ],
        },
      ],
    },
  }); // NextResponse.json sets Content-Type: application/json automatically
}
```

### 3. `app/spoil/[id]/page.tsx`  (preview + store fallback)

> **⚠️ Renders no spoil on production.** `https://www.thespoilert.com/spoil/164`
> returns HTTP 200 and the site header/footer, but no spoil title, description or
> OG tags — so anyone without the app installed lands on a blank page, and
> WhatsApp previews show only "Spoilert". (The route exists: `/spoils/164`, which
> does not, returns a hard 404.) The working page is at `/spoil-details/<id>`.
>
> **Serve the canonical page at `/spoil/[id]/[slug]`**, using what currently
> renders at `/spoil-details/<id>`, then 301 both short forms to it:
>
> ```js
> { source: '/spoil-details/:id', destination: '/spoil/:id/:slug', permanent: true }
> { source: '/spoil/:id',         destination: '/spoil/:id/:slug', permanent: true }
> ```
>
> `/spoil/:id` needs the redirect because `ShareLinks.spoil` emits it without a
> slug, and deliberately stays that way: generating a slug app-side would not
> always match the backend's, which would mean two URLs for one page. A 301
> consolidates onto the canonical URL instead.
>
> Redirects never interfere with deep links — when the app is installed the OS
> opens it from the AASA/manifest *before* any HTTP request. The flip side is the
> note above: a redirect also cannot *rescue* a link iOS has already declined.
```tsx
import type { Metadata } from "next";

const API = "https://spoilert.blinkersnigeria.com/api/v1"; // prod: https://api.thespoilert.com/api/v1
const PLAY = "https://play.google.com/store/apps/details?id=com.app.spoilert";
const APPSTORE = "https://apps.apple.com/app/id<APP_STORE_NUMERIC_ID>";

// Server-rendered OG tags -> this is what makes WhatsApp/Slack show a preview.
// NOTE: the spoil endpoint used here MUST be publicly reachable (no auth),
// because link crawlers are unauthenticated. Ask the backend for a public
// spoil-metadata endpoint if /spoils/{id} requires a token.
export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  try {
    const res = await fetch(`${API}/spoils/${params.id}`, { next: { revalidate: 300 } });
    const spoil = (await res.json())?.data;
    return {
      title: spoil?.title ?? "Spoilert",
      description: spoil?.description ?? "Learn something new on Spoilert.",
      openGraph: {
        title: spoil?.title ?? "Spoilert",
        description: spoil?.description ?? "",
        images: spoil?.cover_image ? [spoil.cover_image] : [],
      },
    };
  } catch {
    return { title: "Spoilert" };
  }
}

export default function SpoilPage({ params }: { params: { id: string } }) {
  // If the app is installed + verified, the OS opens it and this page never loads.
  // Otherwise this client script sends the user to the right store.
  const js = `
    var ua = navigator.userAgent || "";
    var ios = /iphone|ipad|ipod/i.test(ua);
    var android = /android/i.test(ua);
    if (ios) location.replace(${JSON.stringify(APPSTORE)});
    else if (android) location.replace(${JSON.stringify(PLAY)});
  `;
  return (
    <main style={{ textAlign: "center", padding: 48, fontFamily: "system-ui" }}>
      <h1>Opening Spoilert…</h1>
      <p>If the app didn't open, install it to view this spoil.</p>
      <a href={PLAY}>Get the app</a>
      <script dangerouslySetInnerHTML={{ __html: js }} />
    </main>
  );
}
```

> Per environment: the **staging** Next.js deploy uses the staging fingerprints
> above; the **production** deploy must use the production `assetlinks.json`
> values (`com.app.spoilert`) and `API = https://api.thespoilert.com/api/v1`.
> After deploying, verify: `curl -i https://<domain>/.well-known/assetlinks.json`
> returns 200 + `application/json`.

---

## (Non-Next.js reference) What to deploy on each domain

1. **`/.well-known/assetlinks.json`** — Android App Links verification.
   - Served at exactly `https://<domain>/.well-known/assetlinks.json`
   - `Content-Type: application/json`, HTTP 200, no redirects.
2. **`/.well-known/apple-app-site-association`** — iOS Universal Links.
   - Served at exactly `https://<domain>/.well-known/apple-app-site-association`
   - **No `.json` extension.** `Content-Type: application/json`, HTTP 200, no redirects.
3. **A page (or route) at `/spoil/<id>`** — the human/web fallback.
   - When the app is installed and the link is verified, the OS opens the app and
     this page is never shown.
   - When the app is NOT installed, the browser loads this page; it must redirect
     the user to the correct app store. See `spoil-redirect.html` for a template.

## Assessment invitation links

The mobile app already declares `/assessment` on the production and Vercel
domains in Android App Links and iOS Associated Domains. The AASA reference
files in this folder now include public and private assessment paths; deploy
those contents through the website's `/.well-known/apple-app-site-association`
route on both domains. Keep the existing `assetlinks.json` unchanged.

For the first end-to-end test, have the website send an explicit assessment ID
and token, for example
`https://spoilert-web-app-vercel.vercel.app/assessment?id=7&token=<PUBLIC_TOKEN>`.
The app currently needs the numeric ID to call its start-attempt endpoint. A
token-only URL (`/assessment?token=...`) cannot be resolved by the mobile app
yet; it requires either a backend endpoint that resolves a public token to an
assessment ID or a start-attempt API that accepts the token without the ID.
The website must not assume the token is the assessment ID.

The website route must also provide a browser fallback when the app is not
installed, and preserve the full query string when opening the app/store link.
For testing, use a physical device with the development/staging app installed
and verified against the Vercel domain; simulator taps may open the browser
depending on OS link-verification state.

## SHA-256 fingerprints (already filled in)

`assetlinks.json` fingerprints are populated:
- **Production** (`thespoilert.com`, `com.app.spoilert`): Play App Signing key +
  upload key.
- **Staging/Dev** (website `spoilert-web-app-vercel.vercel.app`,
  `com.example.spoilert.staging` / `.dev`): the local release keystore key +
  this machine's debug keystore key. If you later distribute either flavor via
  Play (Play App Signing), add that app's App signing SHA-256 here too.

## Still to fill in

- **`<APP_STORE_NUMERIC_ID>`** in `spoil-redirect.html`: the App Store numeric id
  (e.g. `id6450000000`) once the iOS app is published. Not needed for the
  app-installed deep-link path.

## Verifying after deploy

- Android: `https://developers.google.com/digital-asset-links/tools/generator`
  or `adb shell pm get-app-links com.app.spoilert` on a device.
- iOS: `https://app-site-association.cdn-apple.com/a/v1/<domain>` (Apple's CDN
  cache) and Apple's "Associated Domains" debugging.

> Note (iOS): the Apple Developer account must have the **Associated Domains**
> capability enabled for App ID `com.app.spoliert`, otherwise signed builds that
> include the entitlement will fail. The mobile app already ships the
> `applinks:` entitlement for these domains.
