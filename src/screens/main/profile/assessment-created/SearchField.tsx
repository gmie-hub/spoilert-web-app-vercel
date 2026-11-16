import { FiSearch } from "react-icons/fi";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Fill the row instead of stopping at the usual width. */
  stretch?: boolean;
}

// The search box of the assessment pages; the placeholder doubles as its name
// for screen readers.
const SearchField = ({
  value,
  onChange,
  placeholder,
  stretch = false,
}: SearchFieldProps) => (
  <label className={`relative block w-full ${stretch ? "" : "max-w-[476px]"}`}>
    <span className="sr-only">{placeholder}</span>
    <FiSearch
      aria-hidden="true"
      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-light"
    />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-12 w-full rounded-xl border border-gray-lightest bg-[#FBFBFB] pl-11 pr-4 text-sm text-black outline-none transition-colors placeholder:text-gray-light focus:border-gray-darkest"
    />
  </label>
);

export default SearchField;
