import * as React from 'react';
import Typeahead, { TypeaheadHandle } from './Typeahead';
import { searchSource, renderSearchSuggestion } from './TypeaheadSources';
import { ControllerContext } from 'nuri/components';
import { SearchResultItem } from '../../../shared/client';

class SearchInput extends React.Component<{
  onSelect?(title: string): void;
  wrapperClassName?: string;
  inputClassName?: string;
}> {
  static contextType = ControllerContext;
  private typeahead = React.createRef<TypeaheadHandle>();

  render() {
    return (
      <Typeahead
        ref={this.typeahead}
        className={this.props.inputClassName}
        type="search"
        placeholder="검색할 작품명 입력"
        wrapperClassName={this.props.wrapperClassName}
        source={searchSource}
        renderSuggestion={renderSearchSuggestion}
        onSelect={this._onItemSelect}
        onKeyDown={this._onKeyDown}
      />
    );
  }

  _onItemSelect = (item: SearchResultItem) => {
    this._onSelect(item.title);
  };

  _onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.defaultPrevented) {
      return;
    }
    const q = this.typeahead.current!.getValue();
    searchSource(q).then(data => {
      if (q != this.typeahead.current!.getValue() || data.length === 0) {
        return;
      }
      if (
        data.filter(function(item) {
          return item.title == q;
        }).length == 1
      ) {
        this._onSelect(q);
      } else {
        this._onSelect(data[0].title);
      }
    });
  };

  _onSelect = (title: string) => {
    this.typeahead.current!.clear();
    if (this.props.onSelect) {
      this.props.onSelect(title);
    } else {
      const path = '/works/' + encodeURIComponent(title) + '/';
      if (this.context) {
        this.context.load({ path, query: {} });
      } else {
        location.href = path;
      }
    }
  };
}

export default SearchInput;
