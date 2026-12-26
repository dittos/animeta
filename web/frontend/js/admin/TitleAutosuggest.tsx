import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import Typeahead, { TypeaheadHandle } from '../ui/Typeahead';
import { cachingSource, renderSuggestion } from '../ui/TypeaheadSources';
import { API } from './ApiClient';
import Styles from './TitleAutosuggest.module.less';
import { SearchResultItem } from '../../../shared/client';

const source = cachingSource<SearchResultItem>(
  query => API.call('/api/admin/v1/TitleAutosuggest/search', { query }),
  20
);

export type TitleAutosuggestHandle = {
  clear(): void;
  setValue(value: string): void;
  getValue(): string;
};

type TitleAutosuggestProps = {
  onSelected: (item: SearchResultItem) => void;
  onValueChange?: (value: string) => void;
};

const TitleAutosuggest = forwardRef<TitleAutosuggestHandle, TitleAutosuggestProps>(
  function TitleAutosuggest({ onSelected, onValueChange }, ref) {
    const typeahead = useRef<TypeaheadHandle>(null);

    useImperativeHandle(ref, () => ({
      clear: () => {
        typeahead.current!.clear();
      },
      setValue: (value: string) => {
        typeahead.current!.setValue(value);
      },
      getValue: () => typeahead.current!.getValue(),
    }));

    return (
      <Typeahead
        ref={typeahead}
        className="form-control"
        wrapperClassName={Styles.wrapper}
        dropdownClassName={Styles.dropdown}
        suggestionClassName={Styles.suggestion}
        activeSuggestionClassName={Styles.activeSuggestion}
        source={source}
        renderSuggestion={renderSuggestion}
        onSelect={onSelected}
        onChange={onValueChange}
      />
    );
  }
);

export default TitleAutosuggest;
