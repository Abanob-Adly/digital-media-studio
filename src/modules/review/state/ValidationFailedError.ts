import type { ValidationResult } from "../chain/PublishValidator";

export class ValidationFailedError extends Error {
  readonly results: ValidationResult[];

  constructor(results: ValidationResult[]) {
    const failed = results.filter((result) => !result.passed).map((result) => result.name);
    super(
      failed.length > 0
        ? `Publish validation failed: ${failed.join(", ")}`
        : "Publish validation failed.",
    );
    this.name = "ValidationFailedError";
    this.results = results;
  }
}
