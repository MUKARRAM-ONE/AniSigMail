export type FieldError = { field: string; message: string };

/** A problem the person can fix, naming the fields involved when they are known. */
export class InputError extends Error {
  constructor(
    message: string,
    readonly fields: FieldError[] = [],
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}

export function fieldProblem(field: string, problem: string, cause?: unknown): InputError {
  const message = `${field} ${problem}`;
  return new InputError(message, [{ field, message }], { cause });
}
