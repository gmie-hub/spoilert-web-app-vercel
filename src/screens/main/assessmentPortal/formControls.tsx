"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { CheckIcon, ChevronDownIcon, type IconComponent } from "./icons";

// Every field shares this look: a faint border while empty, a darker one once
// it holds a value.
const FIELD_BASE =
  "w-full rounded-xl border bg-[#FBFBFB] px-4 text-sm text-black outline-none transition-colors placeholder:text-gray-light focus:border-gray-darkest focus-visible:border-gray-darkest";

const borderFor = (filled: boolean) =>
  filled ? "border-gray-darkest" : "border-gray-lightest";

interface FieldProps {
  id: string;
  label: string;
  children: ReactNode;
}

export const Field = ({ id, label, children }: FieldProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="text-base font-medium text-black">
      {label}
    </label>
    {children}
  </div>
);

interface TextInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Digits only. Kept as a text field so browsers never show spinner arrows. */
  numericOnly?: boolean;
  maxLength?: number;
  /** "email" brings up the email keyboard on phones. */
  type?: "text" | "email";
}

export const TextInput = ({
  id,
  value,
  onChange,
  placeholder,
  numericOnly = false,
  maxLength,
  type = "text",
}: TextInputProps) => (
  <input
    id={id}
    type={type}
    inputMode={numericOnly ? "numeric" : undefined}
    pattern={numericOnly ? "[0-9]*" : undefined}
    autoComplete="off"
    maxLength={maxLength}
    value={value}
    placeholder={placeholder}
    onChange={(event) =>
      onChange(
        numericOnly
          ? event.target.value.replace(/\D/g, "")
          : event.target.value,
      )
    }
    className={`h-12 ${FIELD_BASE} ${borderFor(value !== "")}`}
  />
);

interface TextAreaInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** A Tailwind height class; the modal's fields are taller than the page's. */
  height?: string;
}

export const TextAreaInput = ({
  id,
  value,
  onChange,
  placeholder,
  height = "h-[95px]",
}: TextAreaInputProps) => (
  <textarea
    id={id}
    value={value}
    placeholder={placeholder}
    onChange={(event) => onChange(event.target.value)}
    className={`${height} resize-none py-[7px] leading-normal ${FIELD_BASE} ${borderFor(value !== "")}`}
  />
);

interface UnitInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  unit: string;
  maxLength: number;
  /** Puts the unit straight after the number ("10Pts") instead of a space apart. */
  joinUnit?: boolean;
}

// A digits-only field that shows its unit right after the number ("50 Minutes").
// The unit is drawn over the field, after an invisible copy of the digits, so it
// follows the number as it grows while the field itself only ever holds digits.
export const UnitInput = ({
  id,
  value,
  onChange,
  placeholder,
  unit,
  maxLength,
  joinUnit = false,
}: UnitInputProps) => (
  <div className="relative">
    <TextInput
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      numericOnly
      maxLength={maxLength}
    />

    {value !== "" && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[17px] flex items-center whitespace-pre text-sm text-black"
      >
        <span className="invisible">{value}</span>
        {joinUnit ? unit : ` ${unit}`}
      </span>
    )}
  </div>
);

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectInputProps<T extends string> {
  id: string;
  /** Empty until the creator has picked something. */
  value: T | "";
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder: string;
}

// Looks like the other fields, with a list that opens underneath. The list is
// drawn here rather than by a native <select> so it can match the design.
export const SelectInput = <T extends string>({
  id,
  value,
  onChange,
  options,
  placeholder,
}: SelectInputProps<T>) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const selected = options.find((option) => option.value === value);

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        // Closes the list only, so Escape doesn't also close a modal around it.
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`flex h-12 items-center justify-between gap-2 text-left ${FIELD_BASE} ${borderFor(open || selected !== undefined)}`}
      >
        <span className={selected ? "text-black" : "text-gray-light"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDownIcon
          size={20}
          className={`shrink-0 text-gray-darkest transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute inset-x-0 top-full z-10 mt-1 rounded-xl border border-gray-lightest bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors hover:bg-blue-lightest ${
                  isSelected ? "font-medium text-blue" : "text-black"
                }`}
              >
                {option.label}
                {isSelected && <CheckIcon size={16} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface PickerInputProps {
  id: string;
  type: "date" | "time";
  /** The raw value a date or time input holds (yyyy-mm-dd or HH:mm). */
  value: string;
  /** How the value is shown in the field. */
  display: string;
  placeholder: string;
  icon: IconComponent;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
}

// Looks like the other fields but opens the browser's own date or time picker.
// The native input stays invisible underneath and only supplies the picker and
// the value, so the field can show the date and time the way the design does.
export const PickerInput = ({
  id,
  type,
  value,
  display,
  placeholder,
  icon: Icon,
  onChange,
  min,
  max,
}: PickerInputProps) => {
  const nativeRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const native = nativeRef.current;
    if (!native) return;

    try {
      native.showPicker();
    } catch {
      native.focus();
    }
  };

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        onClick={openPicker}
        className={`flex h-12 items-center justify-between gap-2 text-left ${FIELD_BASE} ${borderFor(value !== "")}`}
      >
        <span className={value ? "text-black" : "text-gray-light"}>
          {value ? display : placeholder}
        </span>
        <Icon size={16} className="shrink-0 text-gray-light" />
      </button>

      <input
        ref={nativeRef}
        type={type}
        value={value}
        min={min}
        max={max}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => onChange(event.target.value)}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />
    </div>
  );
};

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export const Toggle = ({ checked, onChange, label }: ToggleProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative h-5 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue/40 ${
      checked ? "bg-blue" : "bg-[#CCCCCC]"
    }`}
  >
    <span
      className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
        checked ? "translate-x-5" : "translate-x-0"
      }`}
    />
  </button>
);

interface CheckRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Shows a remove button, for rows the creator added. */
  trailing?: ReactNode;
}

export const CheckRow = ({
  label,
  checked,
  onChange,
  trailing,
}: CheckRowProps) => (
  <label className="flex h-[45px] cursor-pointer items-center gap-3 rounded-xl border border-gray-lightest bg-white px-3">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="peer sr-only"
    />

    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue/40 ${
        checked ? "border-blue bg-blue text-white" : "border-gray-light bg-white"
      }`}
    >
      {checked && <CheckIcon size={14} strokeWidth={2.5} />}
    </span>

    <span className="flex-1 text-sm leading-normal text-gray">{label}</span>

    {trailing}
  </label>
);
