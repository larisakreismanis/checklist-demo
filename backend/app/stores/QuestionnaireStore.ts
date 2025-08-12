import { Store, type StoreItem } from "#core/Store.ts"
import type { CREATE_QUESTIONNAIRE_SCHEMA } from "../schemas"

export type QuestionnaireInput = typeof CREATE_QUESTIONNAIRE_SCHEMA._type

export interface Questionnaire extends StoreItem, QuestionnaireInput {}

export class QuestionnaireStore extends Store<Questionnaire> {
  constructor() {
    super("questionnaires")
  }

  override toModel(item: Questionnaire) {
    return {
      id: item.id,
      createdAt: item.createdAt.toISOString(),
      workTypes: item.workTypes,
      interiorWorkDetails: item.interiorWorkDetails ?? [],
      exteriorWorkDetails: item.exteriorWorkDetails ?? [],
      propertyAdditionDetail: item.propertyAdditionDetail ?? null
    }
  }
}
