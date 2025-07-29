import { Store, type StoreItem } from "#core/Store.ts"

interface Questionnaire extends StoreItem {
  question: string
}

export class QuestionnaireStore extends Store<Questionnaire> {
  constructor() {
    super("questionnaires")
  }

  toModel(item: Questionnaire) {
    const model = super.toModel(item)

    return {
      ...model,
      question: item.name
    }
  }
}
