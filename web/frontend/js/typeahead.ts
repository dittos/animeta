type TypeaheadFactory = (node: Element, viewOptions: any, ...datasets: any[]) => any;

let typeaheadPromise: Promise<TypeaheadFactory> | null = null;

export function loadTypeahead(): Promise<TypeaheadFactory> {
  if (!typeaheadPromise) {
    typeaheadPromise = import('./typeahead.bundle.js').then(() => {
      var typeahead = (globalThis as any).typeahead;
      if (!typeahead) {
        throw new Error('typeahead failed to initialize');
      }
      return typeahead as TypeaheadFactory;
    });
  }
  return typeaheadPromise;
}
