import { CREATE_QUESTIONNAIRE_SCHEMA } from "#app/schemas/questionnaire.ts"
import { procedure, router } from "#core/trpc.ts"
import { TRPCError } from "@trpc/server"
import { z } from "zod"

export const questionnaires = router({
  get: procedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    const q = ctx.cradle.questionnaires.get(input.id)
    if (!q) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Questionnaire not found." })
    }
    return ctx.cradle.questionnaires.toModel(q)
  }),

  list: procedure.query(({ ctx }) => {
    return ctx.cradle.questionnaires.getAll().map((r) => ctx.cradle.questionnaires.toModel(r))
  }),

  create: procedure.input(CREATE_QUESTIONNAIRE_SCHEMA).mutation(({ ctx, input }) => {
    const created = ctx.cradle.questionnaires.add(input)
    return ctx.cradle.questionnaires.toModel(created)
  })
})
