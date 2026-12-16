import type { IProject } from "../../../core/interfaces";

export interface ValidationResult {
  name: string;
  passed: boolean;
  message: string;
}

export abstract class PublishValidator {
  protected nextValidator: PublishValidator | null = null;

  setNext(validator: PublishValidator): PublishValidator {
    this.nextValidator = validator;
    return validator;
  }

  validate(project: IProject): ValidationResult[] {
    const result = this.check(project);
    const rest = this.nextValidator ? this.nextValidator.validate(project) : [];
    return [result, ...rest];
  }

  protected abstract check(project: IProject): ValidationResult;
}
