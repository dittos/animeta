import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import { describe, expect, test, vi } from 'vitest';
import Typeahead, { TypeaheadHandle } from './Typeahead';
import styles from './Typeahead.module.less';

function mount(element: React.ReactElement) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  act(() => {
    ReactDOM.render(element, container);
  });
  return {
    container,
    unmount: () => {
      act(() => {
        ReactDOM.unmountComponentAtNode(container);
      });
      container.remove();
    },
  };
}

const items = [
  { title: 'foo', recordCount: 3 },
  { title: 'bar', recordCount: 1 },
];

describe('Typeahead', () => {
  test('renders suggestions, selects with click, and resets value', async () => {
    const ref = React.createRef<TypeaheadHandle>();
    const onSelect = vi.fn();
    const { container, unmount } = mount(
      <Typeahead
        ref={ref}
        source={() => Promise.resolve(items)}
        renderSuggestion={(item: any) => <span className="name">{item.title}</span>}
        onSelect={onSelect}
        delay={0}
      />
    );
    const input = container.querySelector('input')!;
    expect(container.querySelector(`.${styles.wrapper}`)).toBeTruthy();

    await act(async () => {
      Simulate.change(input, { target: { value: 'f' } as any });
      await Promise.resolve();
    });
    const suggestions = container.querySelectorAll(`.${styles.suggestion}`);
    expect(suggestions.length).toBe(2);
    expect(suggestions[0].textContent).toBe('foo');

    act(() => {
      Simulate.click(suggestions[0]);
    });
    expect(onSelect).toHaveBeenCalledWith(items[0]);
    expect(input.value).toBe('foo');

    act(() => {
      ref.current!.setValue('hello');
    });
    expect(ref.current!.getValue()).toBe('hello');
    expect(input.value).toBe('hello');

    act(() => {
      ref.current!.clear();
    });
    expect(ref.current!.getValue()).toBe('');
    unmount();
  });

  test('supports keyboard navigation and Enter selection', async () => {
    const onSelect = vi.fn();
    const onKeyDown = vi.fn();
    const { container, unmount } = mount(
      <Typeahead
        source={() => Promise.resolve(items)}
        renderSuggestion={(item: any) => item.title}
        onSelect={onSelect}
        onKeyDown={onKeyDown}
        delay={0}
      />
    );
    const input = container.querySelector('input')!;
    await act(async () => {
      Simulate.change(input, { target: { value: 'f' } as any });
      await Promise.resolve();
    });

    act(() => {
      Simulate.keyDown(input, { key: 'ArrowDown' });
    });
    expect(container.querySelectorAll(`.${styles.activeSuggestion}`).length).toBe(1);

    act(() => {
      Simulate.keyDown(input, { key: 'Enter' });
    });
    expect(onSelect).toHaveBeenCalledWith(items[0]);
    expect(onKeyDown).toHaveBeenCalled();

    act(() => {
      Simulate.keyDown(input, { key: 'Escape' });
    });
    unmount();
  });

  test('ignores stale responses and closes on blur', async () => {
    let resolveFirst: (value: any[]) => void = () => {};
    let resolveSecond: (value: any[]) => void = () => {};
    const source = vi
      .fn()
      .mockImplementationOnce(() => new Promise(resolve => (resolveFirst = resolve)))
      .mockImplementationOnce(() => new Promise(resolve => (resolveSecond = resolve)));
    const { container, unmount } = mount(
      <Typeahead source={source} renderSuggestion={(item: any) => item.title} delay={0} />
    );
    const input = container.querySelector('input')!;

    await act(async () => {
      Simulate.change(input, { target: { value: 'a' } as any });
      await Promise.resolve();
      Simulate.change(input, { target: { value: 'ab' } as any });
      await Promise.resolve();
    });
    await act(async () => {
      resolveSecond([{ title: 'second', recordCount: 1 }]);
      await Promise.resolve();
    });
    await act(async () => {
      resolveFirst([{ title: 'first', recordCount: 1 }]);
      await Promise.resolve();
    });
    expect(container.querySelectorAll(`.${styles.suggestion}`).length).toBe(1);
    expect(container.querySelector(`.${styles.suggestion}`)!.textContent).toBe('second');

    act(() => {
      Simulate.blur(input);
    });
    expect(container.querySelector(`.${styles.dropdown}`)).toBeNull();
    unmount();
  });
});
