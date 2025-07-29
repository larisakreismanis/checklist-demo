import { z } from "zod"

export const CREATE_QUESTIONNAIRE_SCHEMA = z.object({
  items: z.array(z.string()).min(1, "Please select at least one option")
})

export type CreateQuestionnaireSchema = z.infer<typeof CREATE_QUESTIONNAIRE_SCHEMA>
