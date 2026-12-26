import { Type } from '@sinclair/typebox'
import { renderClientTypes } from './client_types'
import { Nullable } from './schemas/common'

describe('renderClientTypes', () => {
  const Category = Type.Object({
    id: Type.String(),
    name: Type.String(),
  }, { $id: 'Category' })
  const Thing = Type.Object({
    id: Type.String(),
    category: Category,
    score: Nullable(Type.Number()),
    tags: Type.Optional(Type.Array(Type.String())),
    metadata: Type.Record(Type.String(), Type.Number()),
  }, { $id: 'Thing' })

  it('collects referenced named schemas from routes and prints signatures', () => {
    const output = renderClientTypes([
      {
        path: '/api/thing',
        paramsSchema: Type.Object({ id: Type.String() }),
        resultSchema: Thing,
      },
    ])

    expect(output).toContain("export type Category = {\n  id: string;\n  name: string;\n};")
    expect(output).toContain("category: Category;")
    expect(output).toContain("score: null | number;")
    expect(output).toContain("tags?: string[];")
    expect(output).toContain("metadata: { [key: string]: number };")
    expect(output).toContain('call(path: "/api/thing", params: {\n    id: string;\n  }, options?: TOptions): Promise<Thing>')
  })

  it('prints literal unions and arrays of unions', () => {
    const output = renderClientTypes([
      {
        path: '/api/literal',
        paramsSchema: Type.Object({
          type: Nullable(Type.Literal('USER')),
          values: Type.Array(Type.Union([Type.Literal('A'), Type.Literal('B')])),
        }),
        resultSchema: Type.Boolean(),
      },
    ])
    expect(output).toContain("type: null | 'USER';")
    expect(output).toContain("values: ('A' | 'B')[];")
    expect(output).toContain('Promise<boolean>')
  })

  it('rejects duplicate schema ids', () => {
    expect(() => renderClientTypes([
      {
        path: '/api/duplicate',
        paramsSchema: Type.Object({
          a: Type.Object({}, { $id: 'Duplicate' }),
          b: Type.Object({}, { $id: 'Duplicate' }),
        }),
        resultSchema: Type.Boolean(),
      },
    ])).toThrow('Duplicate schema $id: Duplicate')
  })
})
