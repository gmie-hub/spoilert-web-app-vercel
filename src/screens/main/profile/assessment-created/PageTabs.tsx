interface PageTab<T extends string> {
  id: T;
  label: string;
}

interface PageTabsProps<T extends string> {
  label: string;
  tabs: PageTab<T>[];
  active: T;
  onChange: (id: T) => void;
  /** Share the whole row between the tabs instead of giving each a fixed width. */
  stretch?: boolean;
}

// The tab row of the assessment pages: equal-width tabs on a thin line, the
// open one in the brand colour with a bar over the line.
const PageTabs = <T extends string>({
  label,
  tabs,
  active,
  onChange,
  stretch = false,
}: PageTabsProps<T>) => (
  <div
    role="tablist"
    aria-label={label}
    className="flex overflow-x-auto border-b border-gray-lightest scrollbar-hide"
  >
    {tabs.map((tab) => {
      const isActive = tab.id === active;

      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(tab.id)}
          className={`relative h-10 text-base transition-colors ${
            stretch ? "flex-1" : "w-[163px] shrink-0"
          } ${
            isActive
              ? "font-semibold text-blue"
              : "text-gray-darker hover:text-black"
          }`}
        >
          {tab.label}
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 -bottom-px h-0.5 ${
              isActive ? "bg-blue" : "bg-transparent"
            }`}
          />
        </button>
      );
    })}
  </div>
);

export default PageTabs;
