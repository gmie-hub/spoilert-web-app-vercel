import { NextResponse } from "next/server";

// iOS Universal Links, served at /.well-known/apple-app-site-association (no
// `.json` extension). A route handler rather than a file in public/, so the
// response always carries `Content-Type: application/json`.
//
// iOS decides from this file BEFORE making any HTTP request, so a path missing
// here opens Safari even when the app is installed, and no website redirect can
// rescue it. Keep every shape that has ever been shared.
export const dynamic = "force-static";

const APPLE_APP_SITE_ASSOCIATION = {
  applinks: {
    details: [
      {
        // Bundle id is spelled `spoliert` on iOS on purpose (Android: `spoilert`).
        appIDs: ["632C37QKZN.com.app.spoliert"],
        components: [
          {
            "/": "/spoil/*",
            comment: "Spoil deep links: canonical /spoil/<id>/<slug> and bare /spoil/<id>",
          },
          {
            "/": "/spoil-details/*",
            comment: "Spoil deep links: legacy /spoil-details/<id>",
          },
          {
            "/": "/assessment",
            comment: "Public assessment links; id and token are query parameters",
          },
          {
            "/": "/assessment/*",
            comment: "Assessment take links",
          },
          {
            "/": "/asessment/accept",
            comment: "Private assessment invitation links (legacy spelling)",
          },
        ],
      },
    ],
  },
};

export function GET() {
  return NextResponse.json(APPLE_APP_SITE_ASSOCIATION);
}
