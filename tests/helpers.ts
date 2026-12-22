import example from "../examples/signature.json";
import { parseSignature, type Signature } from "../lib/engine/schema";

type Overrides = {
  identity?: Record<string, unknown>;
  design?: Record<string, unknown>;
  [key: string]: unknown;
};

export function input(overrides: Overrides = {}): Record<string, unknown> {
  return {
    ...example,
    ...overrides,
    identity: { ...example.identity, ...overrides.identity },
    design: { ...example.design, ...overrides.design },
  };
}

export function signature(overrides: Overrides = {}): Signature {
  const result = parseSignature(input(overrides));
  if (!result.success) throw new Error(JSON.stringify(result.fields));
  return result.data;
}
