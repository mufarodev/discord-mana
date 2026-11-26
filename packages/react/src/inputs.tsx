import React, { useContext, useEffect, useId, useRef, useState } from "react";
import { cx } from "@mana/core";
import { HiddenVisually, useManaContext } from "./context";
import { Field, FieldContext, InputField, splitFieldProps, Text, type FieldProps } from "./primitives";
import { IconButton } from "./buttons";
import {
  CheckmarkSmallBoldIcon,
  CircleXIcon,
  EyeIcon,
  EyeSlashIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusSmallIcon,
} from "./icons";

/* ===== CharacterCount & useInputValidation ===== */
export interface CharacterCountProps {
  valueLength: number;
  maxLength?: number;
  showRemaining?: boolean;
}

export function CharacterCount({ valueLength, maxLength, showRemaining = false }: CharacterCountProps) {
  if (maxLength == null) return null;
  const remaining = maxLength - valueLength;
  const overLimit = remaining < 0;
  return (
    <Text
      tag="span"
      variant="body-xs/normal"
      color="none"
      className="mana-char-count"
      data-over-limit={overLimit ? "true" : undefined}
    >
      {showRemaining ? remaining : `${valueLength}/${maxLength}`}
    </Text>
  );
}

export function useInputValidation(options: {
  value: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  error?: React.ReactNode;
}) {
  const { i18n } = useManaContext();
  const { value, minLength, maxLength, required, error } = options;
  let message: React.ReactNode = error;
  if (!message && required && value.trim().length === 0) {
    message = "Required";
  } else if (!message && minLength != null && value.length > 0 && value.length < minLength) {
    message = i18n.MINIMUM_LENGTH_ERROR(minLength);
  } else if (!message && maxLength != null && value.length > maxLength) {
    message = i18n.MAXIMUM_LENGTH_ERROR(maxLength);
  }
  return { hasError: Boolean(message), errorMessage: message };
}

/* ===== Checkbox (Barrel + data-mana-component="checkbox" — 568385.js) ===== */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean, value?: string) => void;
  disabled?: boolean;
  displayOnly?: boolean;
  label?: React.ReactNode;
  description?: React.ReactNode;
  labeledBy?: string;
  leadingIcon?: React.ReactNode;
  value?: string;
  labelType?: "primary" | "secondary";
  usageVariant?: "single" | "indicator";
  className?: string;
}

export function Checkbox({
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  displayOnly = false,
  label,
  description,
  labeledBy,
  leadingIcon,
  value,
  labelType = "primary",
  usageVariant = "single",
  className,
}: CheckboxProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const isChecked = checked ?? internal;
  const [anim, setAnim] = useState<"in" | "out" | undefined>(undefined);
  const mountedRef = useRef(false);
  const id = useId();

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setAnim(isChecked ? "in" : "out");
  }, [isChecked]);

  const toggle = () => {
    if (disabled || displayOnly) return;
    const next = !isChecked;
    if (checked === undefined) setInternal(next);
    onChange?.(next, value);
  };

  return (
    <label
      data-mana-component="checkbox"
      data-selected={isChecked ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-usage-variant={usageVariant}
      data-anim={anim}
      className={className}
      htmlFor={displayOnly ? undefined : id}
    >
      {!displayOnly && (
        <input
          id={id}
          type="checkbox"
          checked={isChecked}
          disabled={disabled}
          value={value}
          aria-labelledby={labeledBy}
          onChange={toggle}
          className="mana-hidden-visually"
        />
      )}
      <span className="mana-checkbox-box" aria-hidden={true}>
        <svg className="mana-checkbox-dot-svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle className="mana-checkbox-dot" cx="10" cy="10" r="1.1" fill="currentColor" />
        </svg>
        <CheckmarkSmallBoldIcon className="mana-checkbox-stroke" size="sm" color="currentColor" />
      </span>
      {(label || description || leadingIcon) && (
        <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            {leadingIcon}
            {label && (
              <Text
                tag="span"
                variant="body-sm/medium"
                color={labelType === "secondary" ? "text-subtle" : "text-default"}
              >
                {label}
              </Text>
            )}
          </span>
          {description && (
            <Text tag="span" variant="body-xs/normal" color="text-subtle">
              {description}
            </Text>
          )}
        </span>
      )}
    </label>
  );
}

/* ===== CheckboxGroup (data-mana-component="checkbox-group" — 167417.js) ===== */
export interface CheckboxGroupOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  leadingIcon?: React.ReactNode;
}

export interface CheckboxGroupProps extends Omit<FieldProps, "children"> {
  options: CheckboxGroupOption[];
  selectedValues?: string[];
  defaultSelectedValues?: string[];
  onChange?: (values: string[]) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function CheckboxGroup(allProps: CheckboxGroupProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    options,
    selectedValues,
    defaultSelectedValues = [],
    onChange,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
  } = props;
  const [internal, setInternal] = useState<string[]>(defaultSelectedValues);
  const current = selectedValues ?? internal;

  const handleToggle = (optVal: string, checked: boolean) => {
    const next = checked ? [...current, optVal] : current.filter((v) => v !== optVal);
    if (selectedValues === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <Field {...fieldProps} role="group">
      <div
        data-mana-component="checkbox-group"
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {options.map((opt) => (
          <Checkbox
            key={opt.value}
            value={opt.value}
            label={opt.label}
            description={opt.description}
            leadingIcon={opt.leadingIcon}
            disabled={fieldProps.disabled || opt.disabled}
            checked={current.includes(opt.value)}
            onChange={(c) => handleToggle(opt.value, c)}
          />
        ))}
      </div>
    </Field>
  );
}

/* ===== BaseRadioGroup & RadioIndicator (data-mana-component="BaseRadioGroup" — 771871.js) ===== */
export function RadioIndicator({ checked, disabled }: { checked?: boolean; disabled?: boolean }) {
  return (
    <span
      className="mana-radio-indicator"
      data-checked={checked ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      aria-hidden={true}
    />
  );
}

export interface RadioOption<T extends string = string> {
  name: React.ReactNode;
  value: T;
  desc?: React.ReactNode;
  leadingIcon?: React.ReactNode;
  disabled?: boolean;
}

export interface BaseRadioGroupProps<T extends string = string> extends Omit<FieldProps, "children"> {
  options: RadioOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function BaseRadioGroup<T extends string = string>(allProps: BaseRadioGroupProps<T>) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const { options, value, defaultValue, onChange, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy } = props;
  const [internal, setInternal] = useState<T | undefined>(defaultValue ?? options[0]?.value);
  const current = value ?? internal;
  const groupName = useId();

  const select = (next: T) => {
    if (fieldProps.disabled) return;
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  return (
    <Field {...fieldProps} role="radiogroup">
      <div
        data-mana-component="BaseRadioGroup"
        role="radiogroup"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {options.map((opt) => {
          const isSelected = current === opt.value;
          const isDisabled = Boolean(fieldProps.disabled || opt.disabled);
          return (
            <label
              key={opt.value}
              className="mana-radio-item"
              data-selected={isSelected ? "true" : undefined}
              data-disabled={isDisabled ? "true" : undefined}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={isSelected}
                disabled={isDisabled}
                onChange={() => !isDisabled && select(opt.value)}
                className="mana-hidden-visually"
              />
              <RadioIndicator checked={isSelected} disabled={isDisabled} />
              <span style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  {opt.leadingIcon}
                  <Text tag="span" variant="body-md/medium" color="text-strong">
                    {opt.name}
                  </Text>
                </span>
                {opt.desc && (
                  <Text tag="span" variant="body-sm/normal" color="text-subtle">
                    {opt.desc}
                  </Text>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </Field>
  );
}

/* ===== Switch (data-mana-component="switch" — 489718.js, 143129.js) ===== */
export interface SwitchProps extends Omit<FieldProps, "children"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  displayOnly?: boolean;
  hasIcon?: boolean;
  describedBy?: string;
  labelledBy?: string;
  innerRef?: React.Ref<HTMLButtonElement>;
}

const SWITCH_X_1 = "M4.10585 5.3837L5.37864 4.11091L11.884 10.61632L10.6112 11.88912L4.10585 5.3837Z";
const SWITCH_X_2 = "M10.61632 4.11091L11.88912 5.3837L5.3837 11.88912L4.11091 10.61632L10.61632 4.11091Z";
const SWITCH_CHECK_1 = "M6.31649 11.88304L5.0437 10.61032L11.44792 4.20604L12.72072 5.47883L6.31649 11.88304Z";
const SWITCH_CHECK_2 = "M3.26914 8.87224L4.54194 7.59943L7.5588 10.61632L6.28601 11.88912L3.26914 8.87224Z";

export function Switch(allProps: SwitchProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    checked,
    defaultChecked = false,
    onChange,
    displayOnly = false,
    hasIcon = true,
    describedBy,
    labelledBy,
    innerRef,
  } = props;
  const [internal, setInternal] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const isChecked = checked ?? internal;

  const toggle = () => {
    if (fieldProps.disabled || displayOnly) return;
    const next = !isChecked;
    if (checked === undefined) setInternal(next);
    onChange?.(next);
  };

  const control = (ctx?: { controlId?: string; labelId?: string; describedById?: string }) => (
    <button
      ref={innerRef}
      id={ctx?.controlId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-labelledby={labelledBy ?? ctx?.labelId}
      aria-describedby={describedBy ?? ctx?.describedById}
      disabled={fieldProps.disabled}
      data-size="md"
      data-mana-component="switch"
      data-checked={isChecked ? "true" : undefined}
      data-disabled={fieldProps.disabled ? "true" : undefined}
      onPointerDown={() => !fieldProps.disabled && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onClick={toggle}
    >
      <svg className="mana-switch-thumb-svg" viewBox="0 0 24 24" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <rect
          className="mana-switch-thumb-rect"
          x={pressed ? 2 : 4}
          y={pressed ? 6 : 4}
          width={pressed ? 20 : 16}
          height={pressed ? 12 : 16}
          rx={pressed ? 6 : 8}
        />
        {hasIcon && (
          <svg viewBox="0 0 24 24" fill="none">
            <g transform="translate(4 4)">
              <path className="mana-switch-thumb-icon" d={isChecked ? SWITCH_CHECK_1 : SWITCH_X_1} />
              <path className="mana-switch-thumb-icon" d={isChecked ? SWITCH_CHECK_2 : SWITCH_X_2} />
            </g>
          </svg>
        )}
      </svg>
    </button>
  );

  if (fieldProps.label || fieldProps.description || fieldProps.errorMessage) {
    return (
      <Field {...fieldProps} layout={fieldProps.layout ?? "horizontal"}>
        {(ctx) => control(ctx)}
      </Field>
    );
  }
  return control();
}

/* ===== TextInput (data-mana-component="text-input" — 95477.js) ===== */
export interface TextInputProps
  extends Omit<FieldProps, "children" | "role">,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onChange" | "id" | "required" | "disabled"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  size?: "sm" | "md";
  fullWidth?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  revealable?: boolean;
  showCharacterCount?: boolean;
  error?: React.ReactNode;
  inputRef?: React.Ref<HTMLInputElement>;
}

export function TextInput(allProps: TextInputProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    value,
    defaultValue = "",
    onChange,
    type = "text",
    size = "md",
    fullWidth = true,
    readOnly,
    placeholder,
    minLength,
    maxLength,
    leading,
    trailing,
    clearable = false,
    onClear,
    revealable = false,
    showCharacterCount = false,
    error,
    inputRef,
    className,
    ...inputRest
  } = props;

  const { i18n } = useManaContext();
  const [internal, setInternal] = useState(defaultValue);
  const [revealed, setRevealed] = useState(false);
  const current = value ?? internal;
  const effectiveError = fieldProps.errorMessage ?? error;
  const validation = useInputValidation({
    value: current,
    minLength,
    maxLength,
    error: effectiveError,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (value === undefined) setInternal(next);
    onChange?.(next, e);
  };

  const handleClear = () => {
    if (value === undefined) setInternal("");
    onClear?.();
  };

  const effectiveType = revealable && type === "password" ? (revealed ? "text" : "password") : type;

  const renderInput = (ctx?: { controlId?: string; describedById?: string }) => (
    <InputField
      fullWidth={fullWidth}
      readOnly={readOnly}
      disabled={fieldProps.disabled}
      validation={{ hasError: validation.hasError }}
    >
      <div
        data-mana-component="text-input"
        data-size={size}
        data-has-leading={leading ? "true" : undefined}
        data-has-trailing={trailing || clearable || revealable ? "true" : undefined}
        className={className}
      >
        {leading && <span className="mana-text-input-icon">{leading}</span>}
        <input
          ref={inputRef}
          id={ctx?.controlId}
          type={effectiveType}
          value={current}
          readOnly={readOnly}
          disabled={fieldProps.disabled}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          aria-invalid={validation.hasError || undefined}
          aria-describedby={ctx?.describedById}
          onChange={handleChange}
          className="mana-text-input-native"
          {...inputRest}
        />
        {clearable && current.length > 0 && !fieldProps.disabled && !readOnly && (
          <IconButton
            aria-label={i18n.TEXT_INPUT_CLEAR}
            icon={<CircleXIcon size="xs" />}
            onClick={handleClear}
          />
        )}
        {revealable && type === "password" && (
          <IconButton
            aria-label={revealed ? i18n.TEXT_INPUT_HIDE_PASSWORD : i18n.TEXT_INPUT_VIEW_PASSWORD}
            icon={revealed ? <EyeSlashIcon size="xs" /> : <EyeIcon size="xs" />}
            onClick={() => setRevealed((r) => !r)}
          />
        )}
        {trailing && <span className="mana-text-input-icon">{trailing}</span>}
      </div>
    </InputField>
  );

  const countNode = showCharacterCount ? (
    <CharacterCount valueLength={current.length} maxLength={maxLength} />
  ) : undefined;

  if (fieldProps.label || fieldProps.description || validation.errorMessage || fieldProps.helperText || countNode) {
    return (
      <Field
        {...fieldProps}
        errorMessage={validation.errorMessage}
        trailingAuxiliaryContent={countNode}
      >
        {(ctx) => renderInput(ctx)}
      </Field>
    );
  }
  return renderInput();
}

/* ===== TextArea (data-mana-component="text-area" — 103557.js) ===== */
export interface TextAreaProps
  extends Omit<FieldProps, "children" | "role">,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "id" | "required" | "disabled"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  maxRows?: number;
  autosize?: boolean;
  showCharacterCount?: boolean;
  showRemainingCharacterCount?: boolean;
  error?: React.ReactNode;
  inputRef?: React.Ref<HTMLTextAreaElement>;
}

export function TextArea(allProps: TextAreaProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    value,
    defaultValue = "",
    onChange,
    rows = 3,
    minLength,
    maxLength,
    showCharacterCount = false,
    showRemainingCharacterCount = false,
    error,
    readOnly,
    inputRef,
    className,
    ...rest
  } = props;

  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const validation = useInputValidation({
    value: current,
    minLength,
    maxLength,
    error: fieldProps.errorMessage ?? error,
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    if (value === undefined) setInternal(next);
    onChange?.(next, e);
  };

  const countNode =
    showCharacterCount || showRemainingCharacterCount ? (
      <CharacterCount
        valueLength={current.length}
        maxLength={maxLength}
        showRemaining={showRemainingCharacterCount}
      />
    ) : undefined;

  const renderArea = (ctx?: { controlId?: string; describedById?: string }) => (
    <InputField
      fullWidth={true}
      readOnly={readOnly}
      disabled={fieldProps.disabled}
      validation={{ hasError: validation.hasError }}
    >
      <div data-mana-component="text-area" className={className}>
        <textarea
          ref={inputRef}
          id={ctx?.controlId}
          rows={rows}
          value={current}
          readOnly={readOnly}
          disabled={fieldProps.disabled}
          minLength={minLength}
          maxLength={maxLength}
          aria-invalid={validation.hasError || undefined}
          aria-describedby={ctx?.describedById}
          onChange={handleChange}
          className="mana-text-area-native"
          {...rest}
        />
      </div>
    </InputField>
  );

  if (fieldProps.label || fieldProps.description || validation.errorMessage || fieldProps.helperText || countNode) {
    return (
      <Field
        {...fieldProps}
        errorMessage={validation.errorMessage}
        trailingAuxiliaryContent={countNode}
      >
        {(ctx) => renderArea(ctx)}
      </Field>
    );
  }
  return renderArea();
}

/* ===== SearchBar, EditableText, NumberInput, Slider ===== */
export interface SearchBarProps extends Omit<TextInputProps, "type" | "leading"> {
  onQueryChange?: (query: string) => void;
}

export function SearchBar({ placeholder, onChange, onQueryChange, clearable = true, ...rest }: SearchBarProps) {
  const { i18n } = useManaContext();
  return (
    <TextInput
      type="search"
      placeholder={placeholder ?? i18n.SEARCH}
      clearable={clearable}
      leading={<MagnifyingGlassIcon size="xs" color="icon-muted" />}
      onChange={(val, e) => {
        onChange?.(val, e);
        onQueryChange?.(val);
      }}
      {...rest}
    />
  );
}

export interface EditableTextProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function EditableText({ value, onChange, placeholder, disabled }: EditableTextProps) {
  return (
    <TextInput
      value={value}
      onChange={(v) => onChange(v)}
      placeholder={placeholder}
      disabled={disabled}
      size="sm"
    />
  );
}

export interface NumberInputProps extends Omit<FieldProps, "children"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
}

export function NumberInput(allProps: NumberInputProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const { value, defaultValue = 0, min, max, step = 1, onChange } = props;
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  const update = (next: number) => {
    let clamped = next;
    if (min != null) clamped = Math.max(min, clamped);
    if (max != null) clamped = Math.min(max, clamped);
    if (value === undefined) setInternal(clamped);
    onChange?.(clamped);
  };

  return (
    <TextInput
      {...fieldProps}
      type="number"
      value={String(current)}
      onChange={(v) => {
        const parsed = Number(v);
        if (!Number.isNaN(parsed)) update(parsed);
      }}
      trailing={
        <span style={{ display: "inline-flex", gap: "4px" }}>
          <IconButton aria-label="Decrement" icon={<MinusIcon size="xs" />} onClick={() => update(current - step)} />
          <IconButton aria-label="Increment" icon={<PlusSmallIcon size="xs" />} onClick={() => update(current + step)} />
        </span>
      }
    />
  );
}

export interface SliderProps extends Omit<FieldProps, "children"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  marks?: number[];
  snapToMarks?: boolean;
  onChange?: (value: number) => void;
  "aria-label"?: string;
}

export function Slider(allProps: SliderProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    value,
    defaultValue = 50,
    min = 0,
    max = 100,
    step = 1,
    marks,
    snapToMarks = false,
    onChange,
    "aria-label": ariaLabel,
  } = props;
  const [internal, setInternal] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const current = value ?? internal;
  const disabled = Boolean(fieldProps.disabled);
  const hasMarks = Boolean(marks && marks.length > 0);
  const pct = max === min ? 0 : Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100));

  const commitValue = (raw: number) => {
    if (disabled) return;
    let clamped = Math.min(max, Math.max(min, raw));
    if (snapToMarks && marks && marks.length > 0) {
      clamped = marks.reduce((best, m) => (Math.abs(m - clamped) < Math.abs(best - clamped) ? m : best), marks[0]);
    } else if (step > 0) {
      clamped = Math.round((clamped - min) / step) * step + min;
      clamped = Math.min(max, Math.max(min, Number(clamped.toFixed(6))));
    }
    if (value === undefined) setInternal(clamped);
    onChange?.(clamped);
  };

  const valueFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return current;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return current;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * (max - min);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    commitValue(valueFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || disabled) return;
    commitValue(valueFromClientX(e.clientX));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      commitValue(current + step);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      commitValue(current - step);
    } else if (e.key === "Home") {
      e.preventDefault();
      commitValue(min);
    } else if (e.key === "End") {
      e.preventDefault();
      commitValue(max);
    }
  };

  const control = (
    <div
      className="mana-slider"
      data-has-marks={hasMarks ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {hasMarks && marks && (
        <div className="mana-slider-track-marks" aria-hidden={true}>
          {marks.map((m) => {
            const mPct = max === min ? 0 : ((m - min) / (max - min)) * 100;
            return (
              <div key={m} className="mana-slider-mark" style={{ left: `${mPct}%` }}>
                <div className="mana-slider-mark-value">{m}</div>
                <div className="mana-slider-mark-dash" />
              </div>
            );
          })}
        </div>
      )}
      <div className="mana-slider-bar">
        <div className="mana-slider-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div ref={trackRef} className="mana-slider-track">
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel ?? fieldProps.label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-disabled={disabled || undefined}
          className="mana-slider-grabber"
          style={{ left: `${pct}%` }}
          onKeyDown={handleKeyDown}
        >
          {(dragging || hovered) && !disabled && (
            <div className="mana-slider-bubble" aria-hidden={true}>
              {current}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (fieldProps.label || fieldProps.description) {
    return <Field {...fieldProps}>{control}</Field>;
  }
  return control;
}

export { FieldContext, HiddenVisually };
