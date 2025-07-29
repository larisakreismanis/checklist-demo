import { z } from "zod"

export const CREATE_QUESTIONNAIRE_SCHEMA = z.object({
  question: z.string().min(1)
})

export type CreateQuestionnaireSchema = z.infer<typeof CREATE_QUESTIONNAIRE_SCHEMA>
