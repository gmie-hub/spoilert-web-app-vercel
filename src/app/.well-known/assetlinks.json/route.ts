import { NextResponse } from "next/server";

// Android App Links verification, served at /.well-known/assetlinks.json.
//
// This exact file is served on EVERY domain (thespoilert.com, www, and the
// Vercel staging domain) and lists ALL THREE packages. The production app's
// manifest claims all three hosts, so Android verifies each of them against
// `com.app.spoilert`; serving a staging-only file on any domain breaks Play's
// domain verification. Keep it identical to the mobile repo's
// deeplinks/<domain>/.well-known/assetlinks.json rather than editing by hand.
export const dynamic = "force-static";

// const DEBUG_AND_LOCAL_RELEASE_KEYS = [
//   "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
//   "EB:CE:31:C0:93:FD:4D:3C:57:42:F4:DB:76:9D:E0:37:55:D1:BB:6F:0C:4C:94:3A:54:C3:91:79:CF:80:80:45",
// ];

const ASSET_LINKS = [
  // {
  //   relation: ["delegate_permission/common.handle_all_urls"],
  //   target: {
  //     namespace: "android_app",
  //     package_name: "com.example.spoilert.staging",
  //     sha256_cert_fingerprints: DEBUG_AND_LOCAL_RELEASE_KEYS,
  //   },
  // },
  // {
  //   relation: ["delegate_permission/common.handle_all_urls"],
  //   target: {
  //     namespace: "android_app",
  //     package_name: "com.example.spoilert.dev",
  //     sha256_cert_fingerprints: DEBUG_AND_LOCAL_RELEASE_KEYS,
  //   },
  // },
  // {
  //   relation: ["delegate_permission/common.handle_all_urls"],
  //   target: {
  //     namespace: "android_app",
  //     package_name: "com.app.spoilert",
  //     sha256_cert_fingerprints: [
  //       // Play App Signing key: the one Play verifies against.
  //       "CC:62:5B:5B:50:26:31:A3:01:67:E5:02:64:2B:F2:8D:66:D9:4B:DA:CA:B8:6B:F9:B7:2A:42:8F:12:E8:FD:39",
  //       // Upload key, so a locally signed release build verifies too.
  //       "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
  //     ],
  //   },
  // },


    {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.example.spoilert.staging",
      "sha256_cert_fingerprints": [
        "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
        "EB:CE:31:C0:93:FD:4D:3C:57:42:F4:DB:76:9D:E0:37:55:D1:BB:6F:0C:4C:94:3A:54:C3:91:79:CF:80:80:45",
        "3E:BC:99:FE:96:D1:07:3E:CA:A8:55:F3:FE:8A:F5:45:D3:ED:2F:21:A1:D4:64:6E:72:30:5E:86:8E:59:A6:D0"
      ]
    }
  },
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.example.spoilert.dev",
      "sha256_cert_fingerprints": [
        "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7",
        "EB:CE:31:C0:93:FD:4D:3C:57:42:F4:DB:76:9D:E0:37:55:D1:BB:6F:0C:4C:94:3A:54:C3:91:79:CF:80:80:45",
        "3E:BC:99:FE:96:D1:07:3E:CA:A8:55:F3:FE:8A:F5:45:D3:ED:2F:21:A1:D4:64:6E:72:30:5E:86:8E:59:A6:D0"
      ]
    }
  },
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.app.spoilert",
      "sha256_cert_fingerprints": [
        "CC:62:5B:5B:50:26:31:A3:01:67:E5:02:64:2B:F2:8D:66:D9:4B:DA:CA:B8:6B:F9:B7:2A:42:8F:12:E8:FD:39",
        "0A:44:5A:D6:BD:56:14:C4:58:57:D1:44:91:66:F5:0C:1A:AF:16:08:59:8C:E6:B2:2F:6E:E3:FB:EE:A2:1E:A7"
      ]
    }
  }
];

export function GET() {
  return NextResponse.json(ASSET_LINKS);
}
