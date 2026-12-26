// parse5 8 references the ESM "entities/decode" subpath from its declarations.
// TypeScript's classic node module resolution cannot resolve that subpath via
// the "exports" map; declare the type used by parse5's declaration.
declare module 'entities/decode' {
  export class HtmlEntityDecoder {}
}
