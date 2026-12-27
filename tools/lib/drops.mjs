import { Drop, IfTag, UnlessTag, defaultOperators, isTruthy, toValue } from 'liquidjs'

// A missing handle is blank but not nil. Preserve that identity through a
// property chain, and expose the empty string to output, loops and filters.
class MissingResource extends Drop {
  liquidMethodMissing(key) { return key === 'links' ? [] : this }
  valueOf() { return '' }
  toString() { return '' }
  toJSON() { return '' }
}

const missing = new MissingResource()

export function lookup(records, key) {
  return Object.hasOwn(records, key) ? records[key] : missing
}

// Leave the fixture arrays intact for iteration, pagination and JS callers.
// Only handle lookups are permissive. Real records still use strictVariables.
class Handles extends Drop {
  #records
  constructor(records) {
    super()
    this.#records = records
  }
  liquidMethodMissing(key) {
    return lookup(this.#records, key)
  }
  get size() { return this.#records.length ?? Object.keys(this.#records).length }
  get first() { return this.#records[0] ?? missing }
  get last() { return this.#records.at?.(-1) ?? missing }
}

export function handles(records) {
  const index = new Handles(records)
  Object.defineProperty(records, 'toLiquid', { value: () => index })
  return records
}

class ComparisonError extends Error {}

// LiquidJS evaluates operands eagerly. Delay raising until the comparison
// is read, so "false and …" and "true or …" still short-circuit in Liquid.
class InvalidComparison extends Drop {
  constructor(message) {
    super()
    this.error = new ComparisonError(message)
  }
  valueOf() { throw this.error }
}

export const operators = { ...defaultOperators }
for (const op of ['and', 'or']) {
  operators[op] = (left, right, ctx) => {
    if (left instanceof InvalidComparison) return left
    const truth = isTruthy(left, ctx)
    if (truth === (op === 'or')) return truth
    return right instanceof InvalidComparison ? right : isTruthy(right, ctx)
  }
}

for (const op of ['<', '>', '<=', '>=']) {
  operators[op] = (left, right, ctx) => {
    const a = toValue(left)
    const b = toValue(right)
    if (typeof a === 'string' && typeof b === 'number') {
      return new InvalidComparison('comparison of String with ' + b + ' failed')
    }
    if (typeof a === 'number' && typeof b === 'string') {
      const type = Number.isInteger(a) ? 'Integer' : 'Float'
      return new InvalidComparison('comparison of ' + type + ' with ' + JSON.stringify(b) + ' failed')
    }
    return defaultOperators[op](left, right, ctx)
  }
}

// Shopify writes the error at the failing conditional. Catch just that error
// before LiquidJS wraps it, so captures and the rest of the page still render.
export function installConditions(engine) {
  for (const [name, Tag] of [['if', IfTag], ['unless', UnlessTag]]) {
    engine.registerTag(name, class extends Tag {
      *render(ctx, emitter) {
        try {
          yield* super.render(ctx, emitter)
        } catch (error) {
          if (!(error instanceof ComparisonError)) throw error
          const file = this.token.file?.replace(/^.*\/snippets\//, 'snippets/').replace(/\.liquid$/, '')
          const [line] = this.token.getPosition()
          return `Liquid error (${file ? file + ' ' : ''}line ${line}): ${error.message}`
        }
      }
    })
  }
}
