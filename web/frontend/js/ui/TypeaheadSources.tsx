import * as React from 'react';
import { SearchResultItem } from '../../../shared/client';
import { API } from '../ApiClient';
import { TypeaheadSource } from './Typeahead';

export function cachingSource<T>(
  source: TypeaheadSource<T>,
  maxSize: number
): TypeaheadSource<T> {
  var cache: [string, Promise<T[]>][] = [];
  function remove(key: string, promise: Promise<T[]>) {
    for (var i = cache.length - 1; i >= 0; i--) {
      if (cache[i][0] === key && cache[i][1] === promise) {
        cache.splice(i, 1);
      }
    }
  }
  return function(query) {
    for (var i = cache.length - 1; i >= 0; i--) {
      if (cache[i][0] === query) {
        return cache[i][1];
      }
    }
    var promise = source(query);
    cache.push([query, promise]);
    if (cache.length > maxSize) {
      cache.shift();
    }
    promise.then(undefined, function() {
      remove(query, promise);
    });
    return promise;
  };
}

export const searchSource = cachingSource<SearchResultItem>(
  query => API.call('/api/v5/Typeahead/search', { query }),
  20
);

export const suggestSource = cachingSource<SearchResultItem>(
  query => API.call('/api/v5/Typeahead/suggest', { query }),
  20
);

export function SuggestionContent({ item }: { item: SearchResultItem }) {
  return (
    <>
      <span className="title">{item.title}</span>{' '}
      <span className="count">{item.recordCount}명 기록</span>
    </>
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
}

export function HighlightedText({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  if (!query) {
    return <span className="title">{text}</span>;
  }
  const pattern = new RegExp(`(${escapeRegExp(query)})`, 'ig');
  const parts = text.split(pattern);
  return (
    <span className="title">
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <strong key={index} className="tt-highlight">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </span>
  );
}

export function renderSuggestion(item: SearchResultItem) {
  return <SuggestionContent item={item} />;
}

export function renderSearchSuggestion(
  item: SearchResultItem,
  query: string
) {
  return (
    <>
      <HighlightedText text={item.title} query={query} />{' '}
      <span className="count">{item.recordCount}명 기록</span>
    </>
  );
}
