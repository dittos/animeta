import { describe, expect, test } from 'vitest';
import { loadTypeahead } from './typeahead';

function createInput(value = ''): HTMLInputElement {
  const container = document.createElement('div');
  container.innerHTML = `<input id="unless" name="n" placeholder="p" value="${value}" />`;
  document.body.appendChild(container);
  return container.querySelector('input')!;
}

describe('typeahead bundle', () => {
  test('renders suggestions, selects with click, cleans up', async () => {
    const typeahead = await loadTypeahead();
    const input = createInput();
    const onSelected: any[] = [];
    const controller = typeahead(input, null, {
      source: (q: string, cb: any) => cb([{ title: 'foo', recordCount: 3 }, { title: 'bar', recordCount: 1 }]),
      displayKey: 'title',
      templates: {
        suggestion: (item: any) => `<span class="title">${item.title}</span> <span class="count">${item.recordCount}명 기록</span>`,
      },
    }).on('typeahead:selected', (_: any, item: any) => onSelected.push(item));

    const wrapper = input.parentElement!;
    expect(wrapper.className).toBe('twitter-typeahead');
    expect(input.className).toBe('tt-input');
    const menu = wrapper.querySelector('.tt-dropdown-menu') as HTMLElement;
    expect(menu.style.display).toBe('none');

    input.value = 'f';
    input.dispatchEvent(new Event('input'));
    expect(menu.style.display).toBe('block');
    const suggestions = menu.querySelectorAll('.tt-suggestion');
    expect(suggestions.length).toBe(2);
    expect(suggestions[0].querySelector('.title')!.textContent).toBe('foo');
    expect(suggestions[0].querySelector('.count')!.textContent).toBe('3명 기록');

    (suggestions[0] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onSelected.length).toBe(1);
    expect(onSelected[0].title).toBe('foo');
    expect(input.value).toBe('foo');
    expect(menu.style.display).toBe('none');

    controller.typeahead('val', 'hello');
    expect(controller.typeahead('val')).toBe('hello');
    expect(input.value).toBe('hello');

    // keyboard navigation
    input.value = 'f';
    input.dispatchEvent(new Event('input'));
    expect(menu.style.display).toBe('block');
    const down = new KeyboardEvent('keydown', { keyCode: 40, bubbles: true, cancelable: true });
    input.dispatchEvent(down);
    expect(menu.querySelectorAll('.tt-cursor').length).toBe(1);
    const enter = new KeyboardEvent('keydown', { keyCode: 13, bubbles: true, cancelable: true });
    input.dispatchEvent(enter);
    expect(onSelected.length).toBe(2);
    expect(onSelected[1].title).toBe('foo');

    controller.typeahead('destroy');
    expect(document.body.contains(wrapper)).toBe(false);
    expect(input.className).toBe('');
    expect(input.getAttribute('placeholder')).toBe('p');
    expect(input.getAttribute('name')).toBe('n');
    expect(input.getAttribute('id')).toBe('unless');
  });

  test('does not leak custom events and closes on blur', async () => {
    const typeahead = await loadTypeahead();
    const input = createInput('x');
    typeahead(input, { hint: false }, {
      source: (_q: string, cb: any) => cb([{ title: 'xyz', recordCount: 1 }]),
      displayKey: 'title',
    });
    const menu = input.parentElement!.querySelector('.tt-dropdown-menu') as HTMLElement;
    expect(input.parentElement!.querySelector('.tt-hint')).toBeNull();
    input.value = 'xy';
    input.dispatchEvent(new Event('input'));
    expect(menu.style.display).toBe('block');
    input.dispatchEvent(new FocusEvent('focus'));
    input.dispatchEvent(new FocusEvent('blur'));
    expect(menu.style.display).toBe('none');
  });
});
