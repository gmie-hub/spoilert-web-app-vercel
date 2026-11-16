"use client";

import { useMemo, useState } from "react";


import Stack from "@mui/material/Stack";
import Image from "next/image";
import { useRouter } from "next/navigation";

import AdvancedSpoilIcon from "@spt/assets/icons/advanced-spoil.svg";
import AssessmentPortalIcon from "@spt/assets/icons/assessment-portal.svg";
import SimpleSpoilIcon from "@spt/assets/icons/simple-spoil.svg";
import Button from "@spt/components/button";
import { ASSESSMENT_PORTAL_PATH } from "@spt/screens/main/assessmentPortal/content";
import { useAuthStore } from "@spt/store/authStore";
import useCreateSpoilStore from "@spt/store/createSpoilStore";
import { SHOW_ASSESSMENTS } from "@spt/utils/featureFlags";

import type { SpoilTypeOption } from "./types";

// The Assessment Portal is a separate flow from the two Spoylz types, so it
// only exists here, on the chooser, rather than in the shared SpoilTypeOption.
type CreateTypeOption = SpoilTypeOption | "assessment";

const CreateSpoil = () => {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<CreateTypeOption | null>(
    null,
  );

  const spoilTypes = useMemo(
    () => [
      {
        icon: SimpleSpoilIcon,
        title: "Simple Spoylz",
        description: "Create a Spoylz with single lessons",
        value: "simple" as const,
      },
      {
        icon: AdvancedSpoilIcon,
        title: "Advanced Spoylz",
        description: "Create a Spoylz with multiple lessons",
        value: "advanced" as const,
      },
      ...(SHOW_ASSESSMENTS
        ? [
            {
              icon: AssessmentPortalIcon,
              title: "Assessment Portal",
              description: "Create questions and assess students.",
              value: "assessment" as const,
            },
          ]
        : []),
    ],
    [],
  );

  const handleSelect = (value: CreateTypeOption) => {
    setSelectedType(value);

    // Picking the Assessment Portal doesn't start a Spoylz, so it must not
    // wipe a Spoylz draft the user is in the middle of.
    if (value === "assessment") return;

    // clear any previously stored created spoil id and drafts immediately
    const setCreatedSpoilId = useAuthStore.getState().setCreatedSpoilId;
    setCreatedSpoilId?.(null);
    // Reset the in-memory draft too (removeItem only clears the persisted copy).
    useCreateSpoilStore.getState().resetDraft();

    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("advanced-spoil-step");
        sessionStorage.removeItem("simple-spoil-step");
        sessionStorage.removeItem("advanced-spoil-draft");
        sessionStorage.removeItem("simple-spoil-draft");
      }
    } catch {
      // ignore errors
    }
  };

  const handleSelectionContinue = () => {
    if (!selectedType) return;

    if (selectedType === "assessment") {
      router.push(ASSESSMENT_PORTAL_PATH);
      return;
    }

    // clear any previously stored created spoil id when starting a new flow
    const setCreatedSpoilId = useAuthStore.getState().setCreatedSpoilId;
    setCreatedSpoilId?.(null);
    // Reset the in-memory draft too (removeItem only clears the persisted copy).
    useCreateSpoilStore.getState().resetDraft();

    // Remove spoil step keys from sessionStorage
    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("advanced-spoil-step");
        sessionStorage.removeItem("simple-spoil-step");
        // also clear any draft saved in session for a fresh flow
        sessionStorage.removeItem("advanced-spoil-draft");
        sessionStorage.removeItem("simple-spoil-draft");
      }
    } catch {
      // ignore errors
    }

    if (selectedType === "advanced") {
      router.push("/create-spoils/advance-spoil");
    } else {
      router.push("/create-spoils/simple-spoil");
    }
  };

  return (
    <Stack
      mr={{ xs: 2, md: 20 }}
      ml={{ xs: 2, md: 10 }}
      my={{ xs: 2, md: 6 }}
      spacing={6}
    >
      <h3 className="text-2xl font-semibold text-black">Create Spoylz</h3>

      <Stack alignItems="center">
        <Stack width="fit-content" spacing={4}>
          <Stack alignItems={{ md: "center" }} spacing={{ md: 1 }}>
            <h1 className="text-xl font-semibold text-black md:text-[32px]">
              Choose Spoylz Type
            </h1>

            {/* On desktop each sentence gets its own row and never wraps, so the
                end of the second sentence can't drop onto a line by itself. */}
            <p className="text-center text-sm md:text-base">
              <span className="md:block md:whitespace-nowrap">
                Select the type of Spoylz you want to create.
              </span>{" "}
              <span className="md:block md:whitespace-nowrap">
                Choose the option that best fits how detailed you want your
                Spoylz to be.
              </span>
            </p>
          </Stack>

          {/* Three cards don't fit side by side on a phone, so they stack there. */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={{ xs: 2, md: 4 }}
            width="100%"
          >
            {spoilTypes.map((type) => (
              <Stack
                key={type.value}
                spacing={1}
                flex={{ md: 1 }}
                width={{ md: "100%" }}
                onClick={() => handleSelect(type.value)}
                className={`border rounded-xl p-4 cursor-pointer hover:shadow-lg transition-shadow duration-300 active:border-blue-primary ${
                  selectedType === type.value
                    ? "border-[var(--color-blue)] bg-blue-cool"
                    : "border-gray-lightest"
                }`}
              >
                <Image
                  src={type.icon}
                  alt={type.title}
                  width={24}
                  height={24}
                  className="md:h-[40px] md:w-[40px]"
                />

                <Stack spacing={1}>
                  <h2 className="text-black font-semibold md:text-xl">
                    {type.title}
                  </h2>
                  <p className="text-xs md:text-base">{type.description}</p>
                </Stack>
              </Stack>
            ))}
          </Stack>

          <Button disabled={!selectedType} onClick={handleSelectionContinue}>
            Save and Continue
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default CreateSpoil;
