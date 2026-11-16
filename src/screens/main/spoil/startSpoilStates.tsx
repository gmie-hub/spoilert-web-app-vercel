"use client";

export const MessageState = ({
  message,
  tone = "default",
}: {
  message: string;
  tone?: "default" | "error";
}) => (
  <section className="min-h-screen bg-[#FAFAFA] px-4 py-8 sm:px-6 lg:px-20">
    <div className="mx-auto max-w-[1280px]">
      <div
        className={`rounded-[24px] border px-6 py-5 ${
          tone === "error"
            ? "border-red-100 bg-red-50 text-red-700"
            : "border-[#E5E7EB] bg-white text-[#4B5563]"
        }`}
      >
        {message}
      </div>
    </div>
  </section>
);
