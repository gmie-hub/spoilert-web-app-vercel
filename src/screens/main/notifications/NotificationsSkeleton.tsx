"use client";

import Card from "@spt/components/card";
import Bone, { BoneLine } from "@spt/components/skeleton";

const TITLE_WIDTHS = ["w-56", "w-44", "w-64", "w-40", "w-52"];

// Mirrors NotificationsPage: back button, the centred card with its heading and
// the accordion rows (bell, title, date, chevron). The heading is real text.
export default function NotificationsSkeleton() {
  return (
    <div
      className="min-h-[80vh] px-4 py-6 sm:px-6 md:px-[100px]"
      role="status"
      aria-busy="true"
      aria-label="Loading notifications"
    >
      <div className="mb-4 flex items-center gap-4 md:mb-10">
        <Bone className="h-5 w-16" />
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-3xl">
          <Card className="rounded-3xl bg-white">
            <div className="space-y-2">
              <h1 className="text-lg font-semibold text-black">Notifications</h1>

              <div className="flex w-full items-center justify-between">
                <Bone className="h-4 w-36" tone="soft" />
                <Bone className="h-4 w-32" tone="soft" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {TITLE_WIDTHS.map((width) => (
                <div
                  key={width}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#EFEFEF] bg-white p-4"
                >
                  <div className="flex items-start gap-4">
                    <Bone className="h-9 w-9 shrink-0" tone="soft" rounded="rounded-md" />
                    <div>
                      <BoneLine line="h-5" bar="h-3.5" width={width} tone="base" />
                      <BoneLine line="h-4" bar="h-3" width="w-36" className="mt-1" />
                    </div>
                  </div>

                  <Bone className="mt-1 h-[18px] w-2 shrink-0" tone="soft" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
