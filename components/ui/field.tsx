"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/cx";

const controlClass = cx(
  "w-full rounded-sm border-[1.5px] border-field bg-white px-3.5 text-base font-medium text-navy",
  "placeholder:text-[#6b7280] aria-invalid:border-2 aria-invalid:border-danger",
);

interface FieldProps {
  label: string;
  error?: string | false;
  className?: string;
}

function Field({ label, error, errorId, className, children }: FieldProps & { errorId: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
        {label}
        {children}
      </label>
      {error && (
        <p id={errorId} className="mt-1.5 text-[15px] font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const errorProps = (error: FieldProps["error"], errorId: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? errorId : undefined,
});

type TextFieldProps = Omit<ComponentProps<"input">, "className" | "prefix"> &
  FieldProps & { prefix?: string; suffix?: string };

export function TextField({ label, error, className, prefix, suffix, ...props }: TextFieldProps) {
  const errorId = useId();
  return (
    <Field label={label} error={error} errorId={errorId} className={className}>
      <span className="relative block">
        {prefix && (
          <span aria-hidden className="absolute inset-y-0 left-3.5 flex items-center text-base font-normal text-muted">
            {prefix}
          </span>
        )}
        <input
          {...props}
          {...errorProps(error, errorId)}
          className={cx(controlClass, "h-12")}
          style={{
            paddingLeft: prefix ? `${prefix.length * 0.6 + 1.4}rem` : undefined,
            paddingRight: suffix ? `${suffix.length * 0.52 + 1.4}rem` : undefined,
          }}
        />
        {suffix && (
          <span aria-hidden className="absolute inset-y-0 right-3.5 flex items-center text-base font-normal text-muted">
            {suffix}
          </span>
        )}
      </span>
    </Field>
  );
}

export function TextAreaField({ label, error, className, ...props }: Omit<ComponentProps<"textarea">, "className"> & FieldProps) {
  const errorId = useId();
  return (
    <Field label={label} error={error} errorId={errorId} className={className}>
      <textarea rows={3} {...props} {...errorProps(error, errorId)} className={cx(controlClass, "resize-y py-3")} />
    </Field>
  );
}

export type Option = string | { value: string; label: string };

export function SelectField({
  label,
  error,
  className,
  options,
  ...props
}: Omit<ComponentProps<"select">, "className" | "children"> & FieldProps & { options: readonly Option[] }) {
  const errorId = useId();
  return (
    <Field label={label} error={error} errorId={errorId} className={className}>
      <select {...props} {...errorProps(error, errorId)} className={cx(controlClass, "h-12")}>
        {options.map((option) => {
          const { value, label: text } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );
}
