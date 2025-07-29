import { CREATE_QUESTIONNAIRE_SCHEMA } from "#app/schemas/questionnaire.ts"
import { procedure, router } from "#core/trpc.ts"
import { TRPCError } from "@trpc/server"
import { z } from "zod"

export const questionnaires = router({
  get: procedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const questionnaire = ctx.cradle.questionnaires.get(input.id)

    if (!questionnaire) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Questionnaire not found."
      })
    }

    return questionnaire
  }),

  list: procedure.query(async ({ ctx }) => {
    const records = ctx.cradle.questionnaires.getAll()
    return records.map((record) => ({
      id: record.id,
      createdAt: record.createdAt,
      name: record.name
    }))
  }),

  create: procedure.input(CREATE_QUESTIONNAIRE_SCHEMA).mutation(({ ctx, input }) => {
    const questionnaire = ctx.cradle.questionnaires.add(input)

    return ctx.cradle.questionnaires.toModel(questionnaire)
  })
})
