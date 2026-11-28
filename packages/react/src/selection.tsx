import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  addMonths,
  compareDates,
  cx,
  formatCalendarDate,
  formatMonthYear,
  getMonthGrid,
  isDateOutOfBounds,
  isSameDate,
  todayDate,
  WEEKDAY_LABELS,
  type CalendarDateRange,
  type CalendarDateValue,
} from "@mana/core";
import { useManaContext } from "./context";
import { Field, FloatingLayer, InputField, splitFieldProps, Text, type FieldProps } from "./primitives";
import { IconButton } from "./buttons";
import { Spinner } from "./extras";
import { Checkbox } from "./inputs";
import {
  CalendarIcon,
  CheckmarkSmallBoldIcon,
  ChevronSmallDownIcon,
  ChevronSmallLeftIcon,
  ChevronSmallRightIcon,
  CircleXIcon,
  XSmallIcon,
} from "./icons";

export interface TagItem {
  id: string;
  label: string;
  href?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface TagProps {
  id: string;
  label: string;
  size?: "xs" | "sm" | "md";
  variant?: "default" | "filter";
  selected?: boolean;
  isDisabled?: boolean;
  href?: string;
  icon?: React.ReactNode;
  onSelect?: (id: string) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

export function Tag({
  id,
  label,
  size = "md",
  variant = "default",
  selected = false,
  isDisabled = false,
  href,
  icon,
  onSelect,
  onRemove,
  className,
}: TagProps) {
  const { i18n } = useManaContext();
  const Root: React.ElementType = href ? "a" : "span";
  return (
    <Root
      data-mana-component="tag"
      data-size={size}
      data-variant={variant}
      data-selected={selected ? "true" : undefined}
      data-disabled={isDisabled ? "true" : undefined}
      href={href}
      role={href ? undefined : "option"}
      aria-selected={href ? undefined : selected}
      aria-disabled={isDisabled || undefined}
      tabIndex={isDisabled ? -1 : 0}
      className={className}
      onClick={() => !isDisabled && onSelect?.(id)}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (isDisabled) return;
        if (e.key === "Enter" || e.key === " ") {
          if (!href) {
            e.preventDefault();
            onSelect?.(id);
          }
        } else if ((e.key === "Backspace" || e.key === "Delete") && onRemove) {
          e.preventDefault();
          onRemove(id);
        }
      }}
    >
      {icon && <span aria-hidden={true}>{icon}</span>}
      <Text tag="span" variant={size === "xs" ? "body-xs/medium" : "body-sm/medium"} color="currentColor">
        {label}
      </Text>
      {onRemove && !isDisabled && (
        <button
          type="button"
          className="mana-tag-remove"
          aria-label={`${i18n.PRESS_DELETE_TO_REMOVE_TAG}: ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove(id);
          }}
        >
          <XSmallIcon size="xxs" />
        </button>
      )}
    </Root>
  );
}

export interface TagGroupProps {
  items: TagItem[];
  label?: string;
  layout?: "default" | "inline";
  size?: "xs" | "sm" | "md";
  variant?: "default" | "filter";
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Set<string> | string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: Set<string>) => void;
  onRemove?: (keys: Set<string>) => void;
  disabled?: boolean;
  className?: string;
}

export function TagGroup({
  items,
  label,
  layout = "default",
  size,
  variant = "default",
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  onRemove,
  disabled = false,
  className,
}: TagGroupProps) {
  const [internal, setInternal] = useState<Set<string>>(() => new Set(defaultSelectedKeys));
  const selectedSet = selectedKeys
    ? selectedKeys instanceof Set
      ? selectedKeys
      : new Set(selectedKeys)
    : internal;
  const effectiveSize = size ?? (layout === "inline" ? "sm" : "md");

  const handleSelect = (id: string) => {
    if (selectionMode === "none") return;
    const next = new Set(selectedSet);
    if (selectionMode === "single") {
      if (next.has(id)) next.clear();
      else {
        next.clear();
        next.add(id);
      }
    } else {
      if (next.has(id)) next.delete(id);
      else next.add(id);
    }
    if (!selectedKeys) setInternal(next);
    onSelectionChange?.(next);
  };

  return (
    <div data-mana-component="tag-group" data-layout={layout} className={className} aria-label={label}>
      {label && (
        <Text tag="span" variant="body-sm/medium" color="text-strong">
          {label}
        </Text>
      )}
      <div className="mana-tag-list" role={selectionMode === "none" ? undefined : "listbox"}>
        {items.map((item) => (
          <Tag
            key={item.id}
            id={item.id}
            label={item.label}
            href={item.href}
            icon={item.icon}
            size={effectiveSize}
            variant={variant}
            isDisabled={disabled || item.disabled}
            selected={selectedSet.has(item.id)}
            onSelect={handleSelect}
            onRemove={onRemove ? (rid) => onRemove(new Set([rid])) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

export interface ListBoxOption {
  id: string;
  value: string;
  label: string;
  description?: React.ReactNode;
  group?: string;
  disabled?: boolean;
  leading?: React.ReactNode;
}

export function ListBoxEmptyState({ message }: { message?: string }) {
  const { i18n } = useManaContext();
  return (
    <div className="mana-listbox-empty">
      <Text variant="body-sm/normal" color="text-subtle">
        {message ?? i18n.LISTBOX_EMPTY_STATE}
      </Text>
    </div>
  );
}

export interface ListBoxProps {
  items: ListBoxOption[];
  selectionMode?: "single" | "multiple";
  selectedItems?: string[];
  defaultSelectedItems?: string[];
  onSelectionChange?: (values: string[]) => void;
  shouldFocusWrap?: boolean;
  maxVisibleItems?: number;
  loading?: boolean;
  disabled?: boolean;
  emptyMessage?: string;
  renderOption?: (item: ListBoxOption, state: { selected: boolean; active: boolean; index: number }) => React.ReactNode;
  footer?: React.ReactNode;
  "aria-label"?: string;
  className?: string;
}

export function ListBox({
  items,
  selectionMode = "single",
  selectedItems,
  defaultSelectedItems = [],
  onSelectionChange,
  shouldFocusWrap = true,
  maxVisibleItems = 5,
  loading = false,
  disabled = false,
  emptyMessage,
  renderOption,
  footer,
  "aria-label": ariaLabel,
  className,
}: ListBoxProps) {
  const [internal, setInternal] = useState<string[]>(defaultSelectedItems);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const current = selectedItems ?? internal;
  const listId = useId();

  const toggleItem = (item: ListBoxOption) => {
    if (disabled || item.disabled) return;
    let next: string[];
    if (selectionMode === "single") {
      next = [item.value];
    } else {
      next = current.includes(item.value)
        ? current.filter((v) => v !== item.value)
        : [...current, item.value];
    }
    if (selectedItems === undefined) setInternal(next);
    onSelectionChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => {
        if (i === null) return 0;
        return shouldFocusWrap ? (i + 1) % items.length : Math.min(items.length - 1, i + 1);
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => {
        if (i === null) return items.length - 1;
        return shouldFocusWrap ? (i - 1 + items.length) % items.length : Math.max(0, i - 1);
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (activeIndex != null && items[activeIndex]) toggleItem(items[activeIndex]);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, ListBoxOption[]>();
    for (const item of items) {
      const g = item.group ?? "";
      const arr = map.get(g) ?? [];
      arr.push(item);
      map.set(g, arr);
    }
    return [...map.entries()];
  }, [items]);

  let flatIdx = -1;
  const isScrollable = items.length > maxVisibleItems;

  return (
    <div
      data-mana-component="listbox"
      data-scrollable={isScrollable ? "true" : undefined}
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      aria-activedescendant={activeIndex != null && items[activeIndex] ? `${listId}-opt-${activeIndex}` : undefined}
      className={className}
      style={
        isScrollable
          ? { maxHeight: `calc(var(--select-option-height, 40px) * ${maxVisibleItems} + var(--space-4) * 2)` }
          : undefined
      }
      onKeyDown={handleKeyDown}
      onMouseLeave={() => setActiveIndex(null)}
    >
      {loading ? (
        <div className="mana-listbox-empty">
          <Spinner type="spinningCircle" style={{ width: 24, height: 24 }} />
        </div>
      ) : items.length === 0 ? (
        <ListBoxEmptyState message={emptyMessage} />
      ) : (
        grouped.map(([groupName, groupItems]) => (
          <React.Fragment key={groupName || "__default"}>
            {groupName && (
              <Text variant="footnote/semibold" color="text-muted" className="mana-listbox-group-label">
                {groupName}
              </Text>
            )}
            {groupItems.map((item) => {
              flatIdx += 1;
              const idx = flatIdx;
              const isSelected = current.includes(item.value);
              return (
                <div
                  key={item.id}
                  id={`${listId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={disabled || item.disabled || undefined}
                  data-selected={isSelected ? "true" : undefined}
                  data-focus-visible={activeIndex === idx ? "true" : undefined}
                  className="mana-listbox-option"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => toggleItem(item)}
                >
                  <div className="mana-listbox-option-content">
                    {renderOption ? (
                      renderOption(item, { selected: isSelected, active: activeIndex === idx, index: idx })
                    ) : (
                      <>
                        {item.leading}
                        <span className="mana-listbox-option-text">
                          <Text tag="span" variant="body-md/normal" color="currentColor" lineClamp={1} className="mana-listbox-option-label">
                            {item.label}
                          </Text>
                          {item.description != null && (
                            <Text tag="span" variant="body-xs/normal" color="text-subtle" className="mana-listbox-option-description">
                              {item.description}
                            </Text>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                  {!renderOption && (
                    <div className="mana-listbox-selected-icon" aria-hidden={true}>
                      {selectionMode === "multiple" ? (
                        <Checkbox displayOnly checked={isSelected} />
                      ) : isSelected ? (
                        <CheckmarkSmallBoldIcon size="sm" color="currentColor" />
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))
      )}
      {footer != null && <div className="mana-listbox-footer">{footer}</div>}
    </div>
  );
}

export interface SelectInputFieldProps {
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
  isOpen?: boolean;
  hasValue?: boolean;
  hasError?: boolean;
  showChevronButton?: boolean;
  handleToggle?: () => void;
  handleClear?: () => void;
  children?: React.ReactNode;
}

export function SelectInputField({
  disabled = false,
  readOnly = false,
  clearable = false,
  fullWidth = true,
  isOpen = false,
  hasValue = false,
  hasError = false,
  showChevronButton = true,
  handleToggle,
  handleClear,
  children,
}: SelectInputFieldProps) {
  const { i18n } = useManaContext();
  const isInert = disabled || readOnly;
  return (
    <InputField
      fullWidth={fullWidth}
      disabled={disabled}
      readOnly={readOnly}
      validation={{ hasError }}
    >
      <div
        data-mana-component="select-input-field"
        data-disabled={disabled ? "true" : undefined}
        data-read-only={readOnly ? "true" : undefined}
        data-inert={isInert ? "true" : undefined}
        data-open={isOpen ? "true" : undefined}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        onClick={() => !isInert && handleToggle?.()}
        onKeyDown={(e) => {
          if (isInert) return;
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            handleToggle?.();
          }
        }}
      >
        <div className="mana-select-button">{children}</div>
        {clearable && hasValue && !isInert && (
          <button
            type="button"
            className="mana-select-clear"
            aria-label={i18n.CLEAR_SELECTION}
            onClick={(e) => {
              e.stopPropagation();
              handleClear?.();
            }}
          >
            <CircleXIcon size="xs" color="currentColor" />
          </button>
        )}
        {showChevronButton && (
          <span className="mana-select-chevron-btn" aria-hidden={true}>
            <ChevronSmallDownIcon
              size="sm"
              color="currentColor"
              className={cx("mana-select-chevron", isOpen && "mana-select-chevron--open")}
            />
          </span>
        )}
      </div>
    </InputField>
  );
}

export interface SelectProps extends Omit<FieldProps, "children"> {
  options: ListBoxOption[];
  selectionMode?: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onSelectionChange?: (val: string | string[]) => void;
  placeholder?: string;
  loading?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
  readOnly?: boolean;
  closeOnSelect?: boolean;
  maxOptionsVisible?: number;
  renderOption?: ListBoxProps["renderOption"];
  footer?: React.ReactNode;
}

export function Select(allProps: SelectProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    options,
    selectionMode = "single",
    value,
    defaultValue,
    onSelectionChange,
    placeholder,
    loading = false,
    clearable = false,
    fullWidth = true,
    readOnly = false,
    closeOnSelect = selectionMode === "single",
    maxOptionsVisible = 5,
    renderOption,
    footer,
  } = props;

  const { i18n } = useManaContext();
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState<string[]>(() =>
    Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : [],
  );
  const selectedArr =
    value !== undefined ? (Array.isArray(value) ? value : value ? [value] : []) : internal;

  const selectedOptions = options.filter((o) => selectedArr.includes(o.value));

  const handleSelect = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onSelectionChange?.(selectionMode === "single" ? next[0] ?? "" : next);
    if (closeOnSelect) setOpen(false);
  };

  const control = (
    <div data-mana-component="select" data-full-width={fullWidth ? "true" : undefined}>
      <FloatingLayer
        open={open}
        onOpenChange={setOpen}
        placement="bottom"
        spacing={4}
        matchReferenceWidth={true}
        transition="dropdown"
        renderLayer={() => (
          <div className="mana-select-dropdown">
            <ListBox
              items={options}
              selectionMode={selectionMode}
              selectedItems={selectedArr}
              onSelectionChange={handleSelect}
              maxVisibleItems={maxOptionsVisible}
              loading={loading}
              renderOption={renderOption}
              footer={footer}
              aria-label={fieldProps.label ?? "Select options"}
            />
          </div>
        )}
      >
        {({ ref }) => (
          <div ref={ref} style={{ width: fullWidth ? "100%" : undefined }}>
            <SelectInputField
              disabled={fieldProps.disabled}
              readOnly={readOnly}
              clearable={clearable}
              fullWidth={fullWidth}
              isOpen={open}
              hasValue={selectedArr.length > 0}
              hasError={Boolean(fieldProps.errorMessage)}
              handleToggle={() => setOpen((o) => !o)}
              handleClear={() => handleSelect([])}
            >
              {selectedOptions.length === 0 ? (
                <div className="mana-select-placeholder">
                  <Text tag="span" variant="body-md/normal" color="currentColor" lineClamp={1}>
                    {placeholder ?? i18n.SELECT_PLACEHOLDER}
                  </Text>
                </div>
              ) : selectionMode === "single" ? (
                <div className="mana-select-single-option">
                  {selectedOptions[0].leading}
                  <Text tag="span" variant="body-md/normal" color="text-strong" lineClamp={1}>
                    {selectedOptions[0].label}
                  </Text>
                </div>
              ) : (
                <TagGroup
                  layout="inline"
                  size="sm"
                  items={selectedOptions.map((o) => ({ id: o.value, label: o.label }))}
                  onRemove={(keys) => handleSelect(selectedArr.filter((v) => !keys.has(v)))}
                />
              )}
            </SelectInputField>
          </div>
        )}
      </FloatingLayer>
    </div>
  );

  if (fieldProps.label || fieldProps.description || fieldProps.errorMessage) {
    return <Field {...fieldProps}>{control}</Field>;
  }
  return control;
}

export interface ComboBoxProps extends Omit<FieldProps, "children"> {
  options: ListBoxOption[];
  selectionMode?: "single" | "multiple";
  value?: string[];
  defaultValue?: string[];
  onSelectionChange?: (values: string[]) => void;
  onQueryChange?: (query: string) => void;
  placeholder?: string;
  loading?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
  readOnly?: boolean;
  maxOptionsVisible?: number;
  filter?: ((item: ListBoxOption, query: string) => boolean) | false;
  renderOption?: ListBoxProps["renderOption"];
  footer?: React.ReactNode;
}

export function ComboBox(allProps: ComboBoxProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const {
    options,
    selectionMode = "single",
    value,
    defaultValue = [],
    onSelectionChange,
    onQueryChange,
    placeholder,
    loading = false,
    clearable = false,
    fullWidth = true,
    readOnly = false,
    maxOptionsVisible = 5,
    filter,
    renderOption,
    footer,
  } = props;

  const { i18n } = useManaContext();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const selectedArr = value ?? internal;

  const filtered = useMemo(() => {
    if (filter === false) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    if (typeof filter === "function") return options.filter((o) => filter(o, query));
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query, filter]);

  const handleSelect = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onSelectionChange?.(next);
    if (selectionMode === "single") {
      const picked = options.find((o) => o.value === next[0]);
      if (picked) setQuery(picked.label);
      setOpen(false);
    } else {
      setQuery("");
    }
  };

  const control = (
    <div data-mana-component="combobox" data-full-width={fullWidth ? "true" : undefined}>
      <FloatingLayer
        open={open}
        onOpenChange={setOpen}
        placement="bottom"
        spacing={4}
        matchReferenceWidth={true}
        transition="dropdown"
        renderLayer={() => (
          <div className="mana-select-dropdown">
            <ListBox
              items={filtered}
              selectionMode={selectionMode}
              selectedItems={selectedArr}
              onSelectionChange={handleSelect}
              maxVisibleItems={maxOptionsVisible}
              loading={loading}
              renderOption={renderOption}
              footer={footer}
              emptyMessage={query ? i18n.LISTBOX_EMPTY_STATE_WITH_QUERY(query) : i18n.LISTBOX_EMPTY_STATE}
              aria-label={fieldProps.label ?? "ComboBox options"}
            />
          </div>
        )}
      >
        {({ ref }) => (
          <div ref={ref} style={{ width: fullWidth ? "100%" : undefined }}>
            <InputField
              fullWidth={fullWidth}
              disabled={fieldProps.disabled}
              readOnly={readOnly}
              validation={{ hasError: Boolean(fieldProps.errorMessage) }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", width: "100%", padding: "4px 0", flexWrap: "wrap" }}>
                {selectionMode === "multiple" && selectedArr.length > 0 && (
                  <span style={{ paddingInlineStart: "var(--space-12)", display: "flex", minWidth: 0 }}>
                  <TagGroup
                    layout="inline"
                    items={options
                      .filter((o) => selectedArr.includes(o.value))
                      .map((o) => ({ id: o.value, label: o.label }))}
                    onRemove={(keys) => handleSelect(selectedArr.filter((v) => !keys.has(v)))}
                  />
                  </span>
                )}
                <input
                  type="text"
                  role="combobox"
                  aria-expanded={open}
                  aria-autocomplete="list"
                  value={query}
                  disabled={fieldProps.disabled}
                  readOnly={readOnly}
                  placeholder={placeholder ?? i18n.SEARCH}
                  className="mana-text-input-native"
                  onFocus={() => setOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    onQueryChange?.(e.target.value);
                    setOpen(true);
                  }}
                />
                {clearable && (query || selectedArr.length > 0) && (
                  <IconButton
                    aria-label={i18n.CLEAR_SELECTION}
                    icon={<CircleXIcon size="xs" />}
                    onClick={() => {
                      setQuery("");
                      handleSelect([]);
                    }}
                  />
                )}
                {!readOnly && !fieldProps.disabled && (
                  <span className="mana-select-chevron-btn" aria-hidden={true} onClick={() => setOpen(!open)}>
                    <ChevronSmallDownIcon
                      size="sm"
                      color="currentColor"
                      className={cx("mana-select-chevron", open && "mana-select-chevron--open")}
                    />
                  </span>
                )}
              </div>
            </InputField>
          </div>
        )}
      </FloatingLayer>
    </div>
  );

  if (fieldProps.label || fieldProps.description || fieldProps.errorMessage) {
    return <Field {...fieldProps}>{control}</Field>;
  }
  return control;
}

export const SearchableSelect = ComboBox;

export interface TabItemSpec {
  id: string;
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
  panel?: React.ReactNode;
  "aria-label"?: string;
}

export interface TabsProps {
  items: TabItemSpec[];
  selectedId?: string;
  defaultSelectedId?: string;
  onChange?: (id: string) => void;
  variant?: "default" | "overlay";
  disabled?: boolean;
  renderTab?: (item: TabItemSpec, state: { selected: boolean; index: number }) => React.ReactNode;
  "aria-label"?: string;
  className?: string;
}

export function Tabs({
  items,
  selectedId,
  defaultSelectedId,
  onChange,
  variant = "default",
  disabled = false,
  renderTab,
  "aria-label": ariaLabel,
  className,
}: TabsProps) {
  const [internal, setInternal] = useState(defaultSelectedId ?? items[0]?.id ?? "");
  const activeId = selectedId ?? internal;
  const baseId = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number } | null>(null);
  const activeItem = items.find((t) => t.id === activeId);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const activeBtn = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (activeBtn) {
      setIndicatorStyle({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
    }
  }, [activeId, items]);

  const select = (id: string) => {
    if (selectedId === undefined) setInternal(id);
    onChange?.(id);
  };

  return (
    <div data-mana-component="tabs" data-variant={variant} className={className}>
      <div className="mana-tabs-strip">
        <div ref={listRef} role="tablist" aria-label={ariaLabel} className="mana-tabs-list" data-indicator-ready={indicatorStyle ? "true" : undefined}>
          {items.map((item, idx) => {
            const isSelected = item.id === activeId;
            const isDisabled = disabled || item.disabled;
            if (renderTab) {
              return <React.Fragment key={item.id}>{renderTab(item, { selected: isSelected, index: idx })}</React.Fragment>;
            }
            const content = (
              <>
                {item.icon}
                <Text tag="span" variant="body-sm/medium" color="currentColor">
                  {item.label}
                </Text>
                {item.count != null && (
                  <Text tag="span" variant="body-sm/normal" color="text-muted">
                    ({item.count})
                  </Text>
                )}
              </>
            );
            if (item.href && !isDisabled) {
              return (
                <a
                  key={item.id}
                  id={`${baseId}-tab-${item.id}`}
                  href={item.href}
                  target={item.target}
                  rel={item.rel}
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${baseId}-panel-${item.id}`}
                  aria-label={item["aria-label"]}
                  className="mana-tab-item"
                  onClick={() => select(item.id)}
                >
                  {content}
                </a>
              );
            }
            return (
              <button
                key={item.id}
                id={`${baseId}-tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${item.id}`}
                aria-label={item["aria-label"]}
                disabled={isDisabled}
                className="mana-tab-item"
                onClick={() => !isDisabled && select(item.id)}
              >
                {content}
              </button>
            );
          })}
          {indicatorStyle && (
            <div
              className="mana-tabs-indicator"
              style={{
                width: `${indicatorStyle.width}px`,
                transform: `translateX(${indicatorStyle.left}px)`,
              }}
            />
          )}
        </div>
        <div className="mana-tabs-rail" />
      </div>
      {activeItem?.panel != null && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          className="mana-tab-panel"
        >
          {activeItem.panel}
        </div>
      )}
    </div>
  );
}

export interface CalendarProps {
  value?: CalendarDateValue | null;
  defaultValue?: CalendarDateValue;
  onChange?: (date: CalendarDateValue) => void;
  minValue?: CalendarDateValue;
  maxValue?: CalendarDateValue;
  isDateUnavailable?: (date: CalendarDateValue) => boolean;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  className?: string;
}

export function Calendar({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isDateUnavailable,
  disabled = false,
  readOnly = false,
  "aria-label": ariaLabel = "Calendar",
  className,
}: CalendarProps) {
  const { i18n, locale } = useManaContext();
  const [internal, setInternal] = useState<CalendarDateValue | null>(defaultValue ?? null);
  const selected = value !== undefined ? value : internal;
  const init = selected ?? todayDate();
  const [view, setView] = useState({ year: init.year, month: init.month });

  const cells = getMonthGrid(view.year, view.month);

  return (
    <div data-mana-component="calendar" role="application" aria-label={ariaLabel} className={className}>
      <div className="mana-calendar-header">
        <IconButton
          aria-label={i18n.CALENDAR_PREVIOUS_MONTH_LABEL}
          icon={<ChevronSmallLeftIcon size="xs" />}
          disabled={disabled}
          onClick={() => setView((v) => addMonths(v.year, v.month, -1))}
        />
        <Text tag="span" variant="body-sm/semibold" color="text-strong">
          {formatMonthYear(view.year, view.month, locale)}
        </Text>
        <IconButton
          aria-label={i18n.CALENDAR_NEXT_MONTH_LABEL}
          icon={<ChevronSmallRightIcon size="xs" />}
          disabled={disabled}
          onClick={() => setView((v) => addMonths(v.year, v.month, 1))}
        />
      </div>
      <div className="mana-calendar-grid" role="grid">
        {WEEKDAY_LABELS.map((wd) => (
          <Text key={wd} tag="span" variant="footnote/semibold" color="text-muted" className="mana-calendar-weekday">
            {wd}
          </Text>
        ))}
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`empty-${idx}`} />;
          const unavailable =
            disabled || isDateOutOfBounds(cell, minValue, maxValue) || Boolean(isDateUnavailable?.(cell));
          const isSelected = isSameDate(cell, selected);
          return (
            <button
              key={`${cell.year}-${cell.month}-${cell.day}`}
              type="button"
              disabled={unavailable}
              data-selected={isSelected ? "true" : undefined}
              aria-selected={isSelected}
              className="mana-calendar-cell"
              onClick={() => {
                if (unavailable || readOnly) return;
                if (value === undefined) setInternal(cell);
                onChange?.(cell);
              }}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface RangeCalendarProps {
  value?: CalendarDateRange | null;
  defaultValue?: CalendarDateRange;
  onChange?: (range: CalendarDateRange) => void;
  minValue?: CalendarDateValue;
  maxValue?: CalendarDateValue;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  visibleMonths?: 1 | 2;
  "aria-label"?: string;
  className?: string;
}

export function RangeCalendar({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isDisabled = false,
  isReadOnly = false,
  visibleMonths = 1,
  "aria-label": ariaLabel = "Range Calendar",
  className,
}: RangeCalendarProps) {
  const { i18n, locale } = useManaContext();
  const [internal, setInternal] = useState<CalendarDateRange | null>(defaultValue ?? null);
  const [anchor, setAnchor] = useState<CalendarDateValue | null>(null);
  const selected = value !== undefined ? value : internal;
  const init = selected?.start ?? todayDate();
  const [view, setView] = useState({ year: init.year, month: init.month });

  const months = [view, ...(visibleMonths === 2 ? [addMonths(view.year, view.month, 1)] : [])];

  const handlePick = (cell: CalendarDateValue) => {
    if (isDisabled || isReadOnly) return;
    if (!anchor) {
      setAnchor(cell);
      const next: CalendarDateRange = { start: cell, end: cell };
      if (value === undefined) setInternal(next);
      onChange?.(next);
    } else {
      const [start, end] = compareDates(anchor, cell) <= 0 ? [anchor, cell] : [cell, anchor];
      setAnchor(null);
      const next: CalendarDateRange = { start, end };
      if (value === undefined) setInternal(next);
      onChange?.(next);
    }
  };

  return (
    <div data-mana-component="range-calendar" role="application" aria-label={ariaLabel} className={className}>
      <div className="mana-calendar-header">
        <IconButton
          aria-label={i18n.CALENDAR_PREVIOUS_MONTH_LABEL}
          icon={<ChevronSmallLeftIcon size="xs" />}
          disabled={isDisabled}
          onClick={() => setView((v) => addMonths(v.year, v.month, -1))}
        />
        <Text tag="span" variant="body-sm/semibold" color="text-strong">
          {months.map((m) => formatMonthYear(m.year, m.month, locale)).join(" – ")}
        </Text>
        <IconButton
          aria-label={i18n.CALENDAR_NEXT_MONTH_LABEL}
          icon={<ChevronSmallRightIcon size="xs" />}
          disabled={isDisabled}
          onClick={() => setView((v) => addMonths(v.year, v.month, 1))}
        />
      </div>
      <div className="mana-calendar-months">
        {months.map((m) => {
          const cells = getMonthGrid(m.year, m.month);
          return (
            <div key={`${m.year}-${m.month}`} className="mana-calendar-grid" role="grid">
              {WEEKDAY_LABELS.map((wd) => (
                <Text key={wd} tag="span" variant="footnote/semibold" color="text-muted" className="mana-calendar-weekday">
                  {wd}
                </Text>
              ))}
              {cells.map((cell, idx) => {
                if (!cell) return <span key={`e-${idx}`} />;
                const out = isDisabled || isDateOutOfBounds(cell, minValue, maxValue);
                const isStart = isSameDate(cell, selected?.start);
                const isEnd = isSameDate(cell, selected?.end);
                const isEdge = isStart || isEnd;
                const inRange =
                  selected != null &&
                  compareDates(cell, selected.start) > 0 &&
                  compareDates(cell, selected.end) < 0;
                return (
                  <button
                    key={`${cell.year}-${cell.month}-${cell.day}`}
                    type="button"
                    disabled={out}
                    data-selected={isEdge ? "true" : undefined}
                    data-selection-start={isStart ? "true" : undefined}
                    data-selection-end={isEnd ? "true" : undefined}
                    data-in-range={inRange ? "true" : undefined}
                    className="mana-calendar-cell"
                    onClick={() => handlePick(cell)}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface DatePickerProps extends Omit<FieldProps, "children"> {
  value?: CalendarDateValue | null;
  defaultValue?: CalendarDateValue;
  onChange?: (date: CalendarDateValue) => void;
  minValue?: CalendarDateValue;
  maxValue?: CalendarDateValue;
  granularity?: "day" | "minute";
}

export function DatePicker(allProps: DatePickerProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const { value, defaultValue, onChange, minValue, maxValue, granularity = "day" } = props;
  const { i18n } = useManaContext();
  const [internal, setInternal] = useState<CalendarDateValue | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const current = value !== undefined ? value : internal;

  const control = (
    <div data-mana-component="date-picker">
      <FloatingLayer
        open={open}
        onOpenChange={setOpen}
        placement="bottom-start"
        spacing={4}
        transition="dropdown"
        renderLayer={() => (
          <div className="mana-datepicker-dialog">
            <Calendar
              value={current}
              minValue={minValue}
              maxValue={maxValue}
              disabled={fieldProps.disabled}
              onChange={(d) => {
                if (value === undefined) setInternal(d);
                onChange?.(d);
                setOpen(false);
              }}
            />
          </div>
        )}
      >
        {({ ref }) => (
          <div ref={ref} style={{ maxWidth: granularity === "minute" ? "320px" : "180px", width: "100%" }}>
            <InputField disabled={fieldProps.disabled} validation={{ hasError: Boolean(fieldProps.errorMessage) }}>
              <div className="mana-datepicker-input-row">
                <Text tag="span" variant="body-sm/normal" color={current ? "text-default" : "input-placeholder-text-default"}>
                  {current ? formatCalendarDate(current, granularity) : "YYYY-MM-DD"}
                </Text>
                <IconButton
                  aria-label={i18n.DATE_INPUT_OPEN_CALENDAR_LABEL}
                  icon={<CalendarIcon size="xs" />}
                  disabled={fieldProps.disabled}
                  onClick={() => setOpen((o) => !o)}
                />
              </div>
            </InputField>
          </div>
        )}
      </FloatingLayer>
    </div>
  );

  if (fieldProps.label || fieldProps.description || fieldProps.errorMessage) {
    return <Field {...fieldProps}>{control}</Field>;
  }
  return control;
}

export interface DateRangePickerProps extends Omit<FieldProps, "children"> {
  value?: CalendarDateRange | null;
  defaultValue?: CalendarDateRange;
  onChange?: (range: CalendarDateRange) => void;
  minValue?: CalendarDateValue;
  maxValue?: CalendarDateValue;
  granularity?: "day" | "minute";
  fullWidth?: boolean;
}

export function DateRangePicker(allProps: DateRangePickerProps) {
  const { fieldProps, props } = splitFieldProps(allProps);
  const { value, defaultValue, onChange, minValue, maxValue, granularity = "day", fullWidth = false } = props;
  const { i18n } = useManaContext();
  const [internal, setInternal] = useState<CalendarDateRange | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const current = value !== undefined ? value : internal;

  const control = (
    <div data-mana-component="date-range-picker">
      <FloatingLayer
        open={open}
        onOpenChange={setOpen}
        placement="bottom-start"
        spacing={4}
        transition="dropdown"
        renderLayer={() => (
          <div className="mana-datepicker-dialog">
            <RangeCalendar
              value={current}
              minValue={minValue}
              maxValue={maxValue}
              isDisabled={fieldProps.disabled}
              visibleMonths={2}
              onChange={(r) => {
                if (value === undefined) setInternal(r);
                onChange?.(r);
              }}
            />
          </div>
        )}
      >
        {({ ref }) => (
          <div ref={ref} style={{ maxWidth: fullWidth ? undefined : "360px", width: "100%" }}>
            <InputField
              fullWidth={fullWidth}
              disabled={fieldProps.disabled}
              validation={{ hasError: Boolean(fieldProps.errorMessage) }}
            >
              <div className="mana-datepicker-input-row">
                <Text tag="span" variant="body-sm/normal" color={current ? "text-default" : "input-placeholder-text-default"}>
                  {current
                    ? `${formatCalendarDate(current.start, granularity)} – ${formatCalendarDate(current.end, granularity)}`
                    : "YYYY-MM-DD – YYYY-MM-DD"}
                </Text>
                <IconButton
                  aria-label={i18n.DATE_INPUT_OPEN_CALENDAR_LABEL}
                  icon={<CalendarIcon size="xs" />}
                  disabled={fieldProps.disabled}
                  onClick={() => setOpen((o) => !o)}
                />
              </div>
            </InputField>
          </div>
        )}
      </FloatingLayer>
    </div>
  );

  if (fieldProps.label || fieldProps.description || fieldProps.errorMessage) {
    return <Field {...fieldProps}>{control}</Field>;
  }
  return control;
}
