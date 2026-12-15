import type { IProject } from "../../../core/interfaces";
import { ApprovalStatusValidator } from "./ApprovalStatusValidator";
import { AssetIntegrityValidator } from "./AssetIntegrityValidator";
import { MetadataCompletenessValidator } from "./MetadataCompletenessValidator";
import { TimelineNotEmptyValidator } from "./TimelineNotEmptyValidator";
import type { ValidationResult } from "./PublishValidator";
import { PublishValidator } from "./PublishValidator";

export function createPublishValidationChain(): PublishValidator {
  const approval = new ApprovalStatusValidator();
  const timeline = new TimelineNotEmptyValidator();
  const assets = new AssetIntegrityValidator();
  const metadata = new MetadataCompletenessValidator();
  approval.setNext(timeline).setNext(assets).setNext(metadata);
  return approval;
}

export function runPublishValidation(project: IProject): ValidationResult[] {
  return createPublishValidationChain().validate(project);
}
