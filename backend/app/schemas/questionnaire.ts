import { z } from "zod"

export const CREATE_QUESTIONNAIRE_SCHEMA = z
  .object({
    workTypes: z.array(z.string()).min(1, "Select at least one work type"),
    interiorWorkDetails: z.array(z.string()).optional(),
    exteriorWorkDetails: z.array(z.string()).optional(),
    propertyAdditionDetail: z.string().optional()
  })
  .refine((data) => !data.workTypes.includes("addition") || !!data.propertyAdditionDetail, {
    message: "Select one property addition detail",
    path: ["propertyAdditionDetail"]
  })

export type CreateQuestionnaireSchema = z.infer<typeof CREATE_QUESTIONNAIRE_SCHEMA>
