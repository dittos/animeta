import throttle from 'lodash/throttle';
import { SearchResultItem } from '../../../shared/client';
import { loadTypeahead } from '../typeahead';
import { API } from '../ApiClient';

async function jq() {
  return await loadTypeahead()
}

function escapeHTML(html: string): string {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

type TypeaheadSource = (q: string, cb: (result: SearchResultItem[]) => void) => void

function cachingSource(source: TypeaheadSource, maxSize: number): TypeaheadSource {
  var cache: [string, SearchResultItem[]][] = [];
  return function(q, cb) {
    for (var i = cache.length - 1; i >= 0; i--) {
      if (cache[i][0] == q) {
        cb(cache[i][1]);
        return;
      }
    }
    source(q, function(data) {
      cache.push([q, data]);
      if (cache.length >= maxSize) {
        cache.shift();
      }
      cb(data);
    });
  };
}

export const searchSource = cachingSource(
  throttle(function(q, cb) {
    API.call("/api/v5/Typeahead/search", {query: q}).then(cb)
  }, 200),
  20
);

export async function init(node: Element, viewOptions: any, sourceOptions: any) {
  return (await jq())(node, viewOptions, sourceOptions);
}

export function initSuggest(node: Element) {
  return init(node, null, {
    source: cachingSource(
      throttle(function(q, cb) {
        API.call("/api/v5/Typeahead/suggest", {query: q}).then(cb)
      }, 200),
      20
    ),
    displayKey: 'title',
    templates: templates,
  });
}

export const templates = {
  suggestion: function(item: SearchResultItem) {
    return (
      '<span class="title">' +
      escapeHTML(item.title) +
      '</span> <span class="count">' +
      item.recordCount +
      '명 기록</span>'
    );
  },
};
