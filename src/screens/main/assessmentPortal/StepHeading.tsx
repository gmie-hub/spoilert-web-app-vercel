interface StepHeadingProps {
  title: string;
  /** The chosen assessment type, shown as a small tag under the title. */
  typeLabel?: string;
}

const StepHeading = ({ title, typeLabel }: StepHeadingProps) => (
  <div>
    <h2 className="text-xl font-semibold text-black">{title}</h2>

    {typeLabel && (
      <div className="mt-4">
        <span className="inline-block rounded-lg bg-blue-lightest px-2 py-0.5 text-sm font-medium leading-5 text-blue">
          {typeLabel}
        </span>
      </div>
    )}
  </div>
);

export default StepHeading;
