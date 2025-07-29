import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { trpc } from "@/lib/trpc"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import {
  CREATE_QUESTIONNAIRE_SCHEMA,
  CreateQuestionnaireSchema
} from "/workspace/backend/app/schemas/questionnaire.ts"

export function CreateQuestionnairePage() {
  return (
    <div className="flex flex-col gap-4">
      <QuestionnaireForm />
    </div>
  )
}

function QuestionnaireForm() {
  const form = useForm<CreateQuestionnaireSchema>({
    resolver: zodResolver(CREATE_QUESTIONNAIRE_SCHEMA),
    defaultValues: {
      question: ""
    }
  })

  const navigate = useNavigate()

  const { mutateAsync: createQuestionnaire } = useMutation(
    trpc.questionnaires.create.mutationOptions()
  )
  const queryClient = useQueryClient()

  const onSubmit = async (data: CreateQuestionnaireSchema) => {
    try {
      const questionnaire = await createQuestionnaire(data)

      // Invalidate the questionnaires query to refetch the latest data
      queryClient.invalidateQueries({ queryKey: trpc.questionnaires.pathKey() })

      navigate(`/questionnaires/${questionnaire.id}`)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="question"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Name</FormLabel>
              <FormControl>
                <Input autoFocus {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="self-start">
          Submit
        </Button>
      </form>
    </Form>
  )
}
