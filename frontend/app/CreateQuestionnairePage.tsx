import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel
} from "@/components/ui/form"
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
      items: []
    }
  })

  const items = [
    { id: "interior", label: "Interior work" },
    { id: "exterior", label: "Exterior work" },
    { id: "addition", label: "Property additions" }
  ] as const

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { mutateAsync: createQuestionnaire } = useMutation(
    trpc.questionnaires.create.mutationOptions()
  )

  const onSubmit = async (data: CreateQuestionnaireSchema) => {
    try {
      const questionnaire = await createQuestionnaire(data)
      await queryClient.invalidateQueries({ queryKey: trpc.questionnaires.pathKey() })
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
          name="items"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Question 1: Work Type</FormLabel>
              <FormDescription>What kind of work are you doing?</FormDescription>
              <div className="flex flex-col gap-2">
                {items.map((item) => {
                  const isChecked = field.value?.includes(item.id)
                  return (
                    <FormItem key={item.id} className="flex flex-row items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            if (checked && !isChecked) {
                              field.onChange([...field.value, item.id])
                            } else if (!checked && isChecked) {
                              field.onChange(field.value.filter((val) => val !== item.id))
                            }
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal">{item.label}</FormLabel>
                    </FormItem>
                  )
                })}
              </div>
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
