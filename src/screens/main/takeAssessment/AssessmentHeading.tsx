interface AssessmentHeadingProps {
  title: string;
  organization: string | null;
}

// The assessment's name and who it is for, over a rule. The questions page opens
// with the same block as the page before it.
const AssessmentHeading = ({ title, organization }: AssessmentHeadingProps) => (
  <header className="border-b border-gray-lightest pb-4">
    <h1 className="break-words text-xl font-semibold leading-8 text-black sm:text-[22px]">
      {title}
    </h1>

    {organization && (
      <p className="mt-1 break-words text-xs font-medium uppercase tracking-[0.04em] text-gray-darkest">
        {organization}
      </p>
    )}
  </header>
);

export default AssessmentHeading;
