/** The CommonJS build can receive `{ default: x }` where `x` is expected. */
export const interop = <T,>(module: T): T => ((module as { default?: T })?.default ?? module);
