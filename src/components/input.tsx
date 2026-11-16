"use client";

import { ChangeEvent, FC, KeyboardEvent, useState } from "react";

import { useFormikContext } from "formik";
import { useField } from "formik";
import Image from "next/image";
import { FiInfo } from "react-icons/fi";

import EyeIcon from "@spt/assets/icons/eye-slash.svg";
import EyeOpenIcon from "@spt/assets/icons/eye.svg";

interface Props {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  disabled?: boolean;

  /** a short note under the field, e.g. why it can't be edited */
  hint?: string;

  /** focus the field as soon as it mounts, e.g. the first field of a modal form */
  autoFocus?: boolean;

  /** digits only: strips anything non-numeric as the user types */
  numericOnly?: boolean;

  /** with `numericOnly`: also accept a single decimal point, e.g. 49.5 */
  allowDecimal?: boolean;

  /** for side effects like account verification */
  onValueChange?: (value: string) => void;
}

const Input: FC<Props> = ({
  name,
  label,
  placeholder,
  type = "text",
  disabled = false,
  hint,
  autoFocus = false,
  numericOnly = false,
  allowDecimal = false,
  onValueChange,
}) => {
  const [field, meta, helpers] = useField(name);
  const [showPassword, setShowPassword] = useState(false);

  const hasError = meta.touched && Boolean(meta.error);
  const isPassword = type === "password";

  // Digits only — or digits plus a single decimal point when decimals are
  // allowed. A trailing "." is kept so the value can still be typed out.
  const sanitizeNumeric = (value: string) => {
    if (!allowDecimal) return value.replace(/\D/g, "");

    const [whole, ...rest] = value.replace(/[^\d.]/g, "").split(".");

    return rest.length > 0 ? `${whole}.${rest.join("")}` : whole;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const value = numericOnly
      ? sanitizeNumeric(e.target.value)
      : e.target.value;

    helpers.setValue(value);
    onValueChange?.(value);
  };

  const { validateField } = useFormikContext() as any;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (numericOnly) {
      const isControlKey = [
        "Backspace",
        "Delete",
        "Tab",
        "Escape",
        "Enter",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(e.key);
      const isShortcut =
        (e.ctrlKey || e.metaKey) &&
        ["a", "c", "v", "x"].includes(e.key.toLowerCase());
      const isDigit = /^[0-9]$/.test(e.key);
      // Only the first decimal point is worth a keystroke.
      const isDecimalPoint =
        allowDecimal && e.key === "." && !String(field.value ?? "").includes(".");

      if (!isControlKey && !isShortcut && !isDigit && !isDecimalPoint) {
        e.preventDefault();
      }
    }

    if (e.key === "Enter") {
      helpers.setTouched(true);
      // trigger field validation
      validateField(field.name);
    }
  };

  // Keep numeric-only fields as text so browsers never show spinner arrows.
  const inputType = numericOnly
    ? "text"
    : isPassword && showPassword
      ? "text"
      : type;

  return (
    <div className="flex flex-col gap-1">
      <label
        className={`text-sm font-medium ${
          disabled ? "text-gray-500" : "text-gray-700"
        }`}
      >
        {label}
      </label>

      <div className="relative">
        <input
          {...field}
          type={inputType}
          inputMode={
            numericOnly ? (allowDecimal ? "decimal" : "numeric") : undefined
          }
          pattern={
            numericOnly
              ? allowDecimal
                ? "[0-9]*[.]?[0-9]*"
                : "[0-9]*"
              : undefined
          }
          autoComplete={numericOnly ? "off" : undefined}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          value={field.value ?? ""}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={`
            h-12 w-full px-3 rounded-lg border outline-none text-sm
            placeholder:text-gray-400
            [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none
            ${hasError ? "border-red-500" : "border-gray-200"}
            ${disabled ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-[#FBFBFB]"}
          `}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            tabIndex={-1}
          >
            <span className="inline-block w-5 h-5">
              <Image
                width={16}
                height={16}
                src={showPassword ? EyeOpenIcon : EyeIcon}
                alt={showPassword ? "Hide password" : "Show password"}
                style={{ filter: showPassword ? "grayscale(100%)" : "none" }}
              />
            </span>
          </button>
        )}
      </div>

      {/* Formik error lives here only */}
      {hasError && <p className="text-xs text-red-500">{meta.error}</p>}

      {hint && (
        <p className="flex items-start gap-1.5 text-xs text-gray-500">
          <FiInfo aria-hidden="true" className="mt-0.5 shrink-0 text-sm" />
          {hint}
        </p>
      )}
    </div>
  );
};

export default Input;
