import * as React from 'react';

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
  delay?: number;
};

let nextId = 0;

function defaultGetSuggestionValue(item: any): string {
  return item.title;
}

const wrapperStyle: React.CSSProperties = {
  position: 'relative',
  display: 'inline-block',
};

const inputStyle: React.CSSProperties = {
  position: 'relative',
  verticalAlign: 'top',
};

const dropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: '100%',
  left: '0',
  zIndex: 100,
};

const suggestionsStyle: React.CSSProperties = {
  display: 'block',
};

const suggestionStyle: React.CSSProperties = {
  whiteSpace: 'nowrap',
  cursor: 'pointer',
};

const suggestionContentStyle: React.CSSProperties = {
  whiteSpace: 'normal',
};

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
  const inputClassName = className ? `tt-input ${className}` : 'tt-input';

  return (
    <span className="twitter-typeahead" style={wrapperStyle}>
      <input
        ref={inputRef}
        type={type}
        className={inputClassName}
        style={inputStyle}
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
      <span
        ref={dropdownRef}
        className="tt-dropdown-menu"
        style={{ ...dropdownStyle, display: showDropdown ? 'block' : 'none' }}
        onMouseDown={event => event.preventDefault()}
      >
        <span
          id={listIdRef.current}
          role="listbox"
          className="tt-suggestions"
          style={suggestionsStyle}
        >
          {suggestions.map((item, index) => (
            <div
              key={index}
              id={`${listIdRef.current}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={
                index === activeIndex
                  ? 'tt-suggestion tt-cursor'
                  : 'tt-suggestion'
              }
              style={suggestionStyle}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(item)}
            >
              <span style={suggestionContentStyle}>
                {renderSuggestion(item, query)}
              </span>
            </div>
          ))}
        </span>
      </span>
    </span>
  );
}

const Typeahead = React.forwardRef(TypeaheadInner) as <T>(
  props: TypeaheadProps<T> & { ref?: React.Ref<TypeaheadHandle> }
) => React.ReactElement;

export default Typeahead;
