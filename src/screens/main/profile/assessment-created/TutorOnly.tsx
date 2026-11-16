"use client";

import { type ReactNode, useEffect } from "react";

import { useRouter } from "next/navigation";

import { useAuthStore } from "@spt/store/authStore";

interface TutorOnlyProps {
  children: ReactNode;
}

// Only tutors create assessments. The profile menu already leaves the link out
// for everyone else; this keeps the pages themselves closed to anyone who types
// the address, and sends them back to their own profile.
const TutorOnly = ({ children }: TutorOnlyProps) => {
  const router = useRouter();
  const isTutor = useAuthStore((state) => state.user?.role === "tutor");

  useEffect(() => {
    if (!isTutor) router.replace("/profile/profile-details");
  }, [isTutor, router]);

  return isTutor ? <>{children}</> : null;
};

export default TutorOnly;
