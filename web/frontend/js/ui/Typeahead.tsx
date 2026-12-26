import * as React from 'react';
import styles from './Typeahead.module.less';

export type TypeaheadSource<T> = (query: string) => Promise<T[]>;

export type TypeaheadHandle = {
  focus(): void;
  blur(): void;
  clear(): void;
  setValue(value: string): void;
  getValue(): string;
  close(): void;
};

export type TypeaheadProps<T> = {
  source: TypeaheadSource<T>;
  renderSuggestion(item: T, query: string): React.ReactNode;
  getSuggestionValue?(item: T): string;
  onSelect?(item: T): void;
  onChange?(value: string): void;
  onKeyDown?(event: React.KeyboardEvent<HTMLInputElement>): void;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  className?: string;
  wrapperClassName?: string;
  dropdownClassName?: string;
  suggestionClassName?: string;
  activeSuggestionClassName?: string;
  delay?: number;
};

let nextId = 0;

function defaultGetSuggestionValue(item: any): string {
  return item.title;
}

function cx(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(' ');
}

function TypeaheadInner<T>(
  {
    source,
    renderSuggestion,
    getSuggestionValue = defaultGetSuggestionValue,
    onSelect,
    onChange,
    onKeyDown,
    defaultValue = '',
    placeholder,
    type = 'text',
    className,
    wrapperClassName,
    dropdownClassName,
    suggestionClassName,
    activeSuggestionClassName,
    delay = 200,
  }: TypeaheadProps<T>,
  ref: React.Ref<TypeaheadHandle>
) {
  const [value, setValue] = React.useState(defaultValue);
  const [suggestions, setSuggestions] = React.useState<T[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [isOpen, setIsOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dropdownRef = React.useRef<HTMLSpanElement>(null);
  const activeOptionRef = React.useRef<HTMLDivElement>(null);
  const shouldScrollActiveRef = React.useRef(false);
  const valueRef = React.useRef(defaultValue);
  const requestIdRef = React.useRef(0);
  const timerRef = React.useRef<number | null>(null);
  const listIdRef = React.useRef(`typeahead-list-${++nextId}`);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetSuggestions = () => {
    clearTimer();
    requestIdRef.current++;
    setSuggestions([]);
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const setInputValue = (nextValue: string) => {
    valueRef.current = nextValue;
    setValue(nextValue);
  };

  const clear = () => {
    resetSuggestions();
    setQuery('');
    setInputValue('');
  };

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const runSearch = (nextQuery: string) => {
    const requestId = ++requestIdRef.current;
    const result = source(nextQuery);
    if (!result || typeof result.then !== 'function') {
      return;
    }
    result.then(
      items => {
        if (requestId !== requestIdRef.current) {
          return;
        }
        const list = Array.isArray(items) ? items : [];
        setSuggestions(list);
        setQuery(nextQuery);
        setActiveIndex(-1);
        setIsOpen(list.length > 0);
      },
      () => {
        if (requestId !== requestIdRef.current) {
          return;
        }
        setSuggestions([]);
        setActiveIndex(-1);
        setIsOpen(false);
      }
    );
  };

  const scheduleSearch = (nextQuery: string) => {
    clearTimer();
    requestIdRef.current++;
    if (!nextQuery) {
      setSuggestions([]);
      setActiveIndex(-1);
      setIsOpen(false);
      return;
    }
    if (delay <= 0) {
      runSearch(nextQuery);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (valueRef.current !== nextQuery) {
        return;
      }
      runSearch(nextQuery);
    }, delay);
  };

  const select = (item: T) => {
    resetSuggestions();
    setInputValue(getSuggestionValue(item));
    if (onSelect) {
      onSelect(item);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);
    if (onChange) {
      onChange(nextValue);
    }
    scheduleSearch(nextValue);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault();
      shouldScrollActiveRef.current = true;
      setIsOpen(true);
      setActiveIndex(index =>
        index >= suggestions.length - 1 ? 0 : index + 1
      );
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault();
      shouldScrollActiveRef.current = true;
      setIsOpen(true);
      setActiveIndex(index =>
        index <= 0 ? suggestions.length - 1 : index - 1
      );
    } else if (event.key === 'Enter' && isOpen && activeIndex >= 0) {
      const item = suggestions[activeIndex];
      if (item) {
        event.preventDefault();
        select(item);
      }
    } else if (event.key === 'Escape' && isOpen) {
      setIsOpen(false);
      setActiveIndex(-1);
    }
    if (onKeyDown) {
      onKeyDown(event);
    }
  };

  const handleBlur = () => {
    resetSuggestions();
    setQuery('');
  };

  React.useEffect(() => {
    return () => {
      clearTimer();
      requestIdRef.current++;
    };
  }, []);

  React.useEffect(() => {
    if (!isOpen || activeIndex < 0 || !shouldScrollActiveRef.current) {
      return;
    }
    shouldScrollActiveRef.current = false;
    const item = activeOptionRef.current;
    const menu = dropdownRef.current;
    if (!item || !menu) {
      return;
    }
    const itemRect = item.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    if (itemRect.top < menuRect.top) {
      menu.scrollTop -= menuRect.top - itemRect.top;
    } else if (itemRect.bottom > menuRect.bottom) {
      menu.scrollTop += itemRect.bottom - menuRect.bottom;
    }
  }, [activeIndex, isOpen]);

  React.useImperativeHandle(ref, () => ({
    focus: () => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    },
    blur: () => {
      if (inputRef.current) {
        inputRef.current.blur();
      }
    },
    clear,
    setValue: (nextValue: string) => {
      resetSuggestions();
      setQuery('');
      setInputValue(nextValue);
    },
    getValue: () => valueRef.current,
    close,
  }));

  const showDropdown = isOpen && suggestions.length > 0;

  return (
    <span className={cx(styles.wrapper, wrapperClassName)}>
      <input
        ref={inputRef}
        type={type}
        className={cx(styles.input, className)}
        value={value}
        placeholder={placeholder}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={listIdRef.current}
        aria-activedescendant={
          showDropdown && activeIndex >= 0
            ? `${listIdRef.current}-${activeIndex}`
            : undefined
        }
        autoComplete="off"
        spellCheck={false}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      />
      {showDropdown && (
        <span
          ref={dropdownRef}
          className={cx(styles.dropdown, dropdownClassName)}
          onMouseDown={event => event.preventDefault()}
        >
          <span
            id={listIdRef.current}
            role="listbox"
            className={styles.suggestions}
          >
            {suggestions.map((item, index) => (
              <div
                key={index}
                ref={index === activeIndex ? activeOptionRef : undefined}
                id={`${listIdRef.current}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={cx(
                  styles.suggestion,
                  suggestionClassName,
                  index === activeIndex &&
                    (activeSuggestionClassName || styles.activeSuggestion)
                )}
                onMouseEnter={() => {
                  shouldScrollActiveRef.current = false;
                  setActiveIndex(index);
                }}
                onClick={() => select(item)}
              >
                <span className={styles.suggestionContent}>
                  {renderSuggestion(item, query)}
                </span>
              </div>
            ))}
          </span>
        </span>
      )}
    </span>
  );
}

const Typeahead = React.forwardRef(TypeaheadInner) as <T>(
  props: TypeaheadProps<T> & { ref?: React.Ref<TypeaheadHandle> }
) => React.ReactElement;

export default Typeahead;
