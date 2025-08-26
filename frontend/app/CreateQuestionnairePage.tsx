import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form"
import { trpc } from "@/lib/trpc"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import {
  CREATE_QUESTIONNAIRE_SCHEMA,
  CreateQuestionnaireSchema
} from "/workspace/backend/app/schemas/questionnaire"

type ResultType = "IN_HOUSE" | "OTC" | "NONE"

export function CreateQuestionnairePage() {
  return (
    <div className="flex flex-col gap-4">
      <QuestionnaireForm />
    </div>
  )
}

function determineRequirement({
  location = "San Francisco, CA", // hardcoded or extend schema later
  interior = [],
  exterior = [],
  addition = ""
}: {
  location?: string
  interior: string[]
  exterior: string[]
  addition: string
}): ResultType {
  const structuralWork = ["deckConstruction", "garageMods"]
  const propertyAdditionWork = ["adu", "garageConversion", "basementAttic", "other"]

  // In-House Review triggers
  if (
    (addition && propertyAdditionWork.includes(addition)) ||
    interior.includes("newBathroom") ||
    interior.includes("newLaundryRoom") ||
    interior.includes("other") ||
    exterior.includes("other") ||
    (location === "San Francisco, CA" && structuralWork.some((w) => exterior.includes(w)))
  ) {
    return "IN_HOUSE"
  }

  // OTC Review triggers
  if (
    interior.includes("bathroomRemodel") ||
    interior.includes("electrical") ||
    exterior.includes("roofMod") ||
    (exterior.includes("garageDoor") && exterior.includes("exteriorDoors"))
  ) {
    return "OTC"
  }

  // No permit otherwise
  return "NONE"
}

function QuestionnaireForm() {
  const [result, setResult] = useState<ResultType | null>(null)
  const form = useForm<CreateQuestionnaireSchema>({
    resolver: zodResolver(CREATE_QUESTIONNAIRE_SCHEMA),
    defaultValues: {
      workTypes: [],
      interiorWorkDetails: [],
      exteriorWorkDetails: [],
      propertyAdditionDetail: ""
    }
  })

  const { watch, setValue } = form
  const workTypes = watch("workTypes") ?? []
  const interiorSelected = workTypes.includes("interior")
  const exteriorSelected = workTypes.includes("exterior")
  const additionSelected = workTypes.includes("addition")

  // Safety nets, clear dependent values when parent is off
  useEffect(() => {
    if (!interiorSelected) {
      setValue("interiorWorkDetails", [], { shouldDirty: true, shouldValidate: true })
    }
  }, [interiorSelected, setValue])

  useEffect(() => {
    if (!exteriorSelected) {
      setValue("exteriorWorkDetails", [], { shouldDirty: true, shouldValidate: true })
    }
  }, [exteriorSelected, setValue])

  useEffect(() => {
    if (!additionSelected) {
      setValue("propertyAdditionDetail", "", { shouldDirty: true, shouldValidate: true })
    }
  }, [additionSelected, setValue])

  const items = [
    { id: "interior", label: "Interior work" },
    { id: "exterior", label: "Exterior work" },
    { id: "addition", label: "Property additions" }
  ] as const

  const interiorWorkItems = [
    { id: "flooring", label: "Flooring" },
    { id: "bathroomRemodel", label: "Bathroom remodel" },
    { id: "newBathroom", label: "New bathroom" },
    { id: "newLaundryRoom", label: "New laundry room" },
    { id: "electrical", label: "Electrical work" },
    { id: "other", label: "Other" }
  ] as const

  const exteriorWorkItems = [
    { id: "roofMod", label: "Roof modifications or repair" },
    { id: "garageDoor", label: "Garage door replacement" },
    { id: "deckConstruction", label: "Deck construction" },
    { id: "garageMods", label: "Garage modifications" },
    { id: "exteriorDoors", label: "Exterior doors" },
    { id: "fencing", label: "Fencing" },
    { id: "other", label: "Other" }
  ] as const

  const propertyAdditionItems = [
    { id: "adu", label: "ADU (Accessory dwelling unit)" },
    { id: "garageConversion", label: "Garage conversion" },
    { id: "basementAttic", label: "Basement or attic conversion" },
    { id: "other", label: "Other" }
  ] as const

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Save like Create Project
  const { mutateAsync: createQuestionnaire } = useMutation(
    trpc.questionnaires.create.mutationOptions()
  )

  const onSubmit = async (data: CreateQuestionnaireSchema) => {
    try {
      await createQuestionnaire(data)

      //const questionnaire = await createQuestionnaire(data)
      await queryClient.invalidateQueries({ queryKey: trpc.questionnaires.pathKey() })
      //navigate(`/questionnaires/${questionnaire.id}`)

      const permit = determineRequirement({
        interior: data.interiorWorkDetails ?? [],
        exterior: data.exteriorWorkDetails ?? [],
        addition: data.propertyAdditionDetail ?? ""
      })

      setResult(permit)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Q1: Work Types */}
        <FormField
          control={form.control}
          name="workTypes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Work type</FormLabel>
              <FormDescription>Select one or more</FormDescription>
              <div className="flex flex-col gap-2">
                {items.map((item) => {
                  const isChecked = field.value?.includes(item.id)
                  return (
                    <FormItem key={item.id} className="flex flex-row items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checkedVal) => {
                            const checked = Boolean(checkedVal)
                            if (checked && !isChecked) {
                              field.onChange([...(field.value ?? []), item.id])
                            } else if (!checked && isChecked) {
                              const next = (field.value ?? []).filter((val) => val !== item.id)
                              field.onChange(next)
                              if (item.id === "interior") {
                                setValue("interiorWorkDetails", [], {
                                  shouldDirty: true,
                                  shouldValidate: true
                                })
                              }
                              if (item.id === "exterior") {
                                setValue("exteriorWorkDetails", [], {
                                  shouldDirty: true,
                                  shouldValidate: true
                                })
                              }
                              if (item.id === "addition") {
                                setValue("propertyAdditionDetail", "", {
                                  shouldDirty: true,
                                  shouldValidate: true
                                })
                              }
                            }
                          }}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal">{item.label}</FormLabel>
                    </FormItem>
                  )
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Q2: Interior Work Details */}
        {interiorSelected && (
          <FormField
            control={form.control}
            name="interiorWorkDetails"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Interior work details</FormLabel>
                <FormDescription>Select all that apply</FormDescription>
                <div className="flex flex-col gap-2">
                  {interiorWorkItems.map((item) => {
                    const isChecked = field.value?.includes(item.id)
                    return (
                      <FormItem key={item.id} className="flex flex-row items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checkedVal) => {
                              const checked = Boolean(checkedVal)
                              if (checked && !isChecked) {
                                field.onChange([...(field.value ?? []), item.id])
                              } else if (!checked && isChecked) {
                                field.onChange((field.value ?? []).filter((val) => val !== item.id))
                              }
                            }}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">{item.label}</FormLabel>
                      </FormItem>
                    )
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Q3: Exterior Work Details */}
        {exteriorSelected && (
          <FormField
            control={form.control}
            name="exteriorWorkDetails"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exterior work details</FormLabel>
                <FormDescription>Select all that apply</FormDescription>
                <div className="flex flex-col gap-2">
                  {exteriorWorkItems.map((item) => {
                    const isChecked = field.value?.includes(item.id)
                    return (
                      <FormItem key={item.id} className="flex flex-row items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checkedVal) => {
                              const checked = Boolean(checkedVal)
                              if (checked && !isChecked) {
                                field.onChange([...(field.value ?? []), item.id])
                              } else if (!checked && isChecked) {
                                field.onChange((field.value ?? []).filter((val) => val !== item.id))
                              }
                            }}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">{item.label}</FormLabel>
                      </FormItem>
                    )
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Q4: Property Addition Details, single select */}
        {additionSelected && (
          <FormField
            control={form.control}
            name="propertyAdditionDetail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property addition details</FormLabel>
                <FormDescription>Select one option</FormDescription>
                <div className="flex flex-col gap-2">
                  {propertyAdditionItems.map((item) => {
                    const isChecked = field.value === item.id
                    return (
                      <FormItem key={item.id} className="flex flex-row items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checkedVal) => {
                              const checked = Boolean(checkedVal)
                              if (checked) {
                                field.onChange(item.id)
                              } else if (isChecked) {
                                field.onChange("")
                              }
                            }}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">{item.label}</FormLabel>
                      </FormItem>
                    )
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit" className="self-start">
          Create Questionnaire
        </Button>
      </form>
      {result && (
        <div className="border rounded p-4 mt-4">
          {result === "IN_HOUSE" && (
            <>
              <h2 className="font-bold text-lg">✅ In-House Review Process</h2>
              <ul className="list-disc ml-5 mt-2">
                <li>A building permit is required.</li>
                <li>Include plan sets.</li>
                <li>Submit application for in-house review.</li>
              </ul>
            </>
          )}
          {result === "OTC" && (
            <>
              <h2 className="font-bold text-lg">✅ Over-the-Counter Submission Process</h2>
              <ul className="list-disc ml-5 mt-2">
                <li>A building permit is required.</li>
                <li>Submit application for OTC review.</li>
              </ul>
            </>
          )}
          {result === "NONE" && (
            <>
              <h2 className="font-bold text-lg">❌ No Permit Required</h2>
              <p className="mt-2">Nothing is required! You’re set to build.</p>
            </>
          )}
        </div>
      )}
    </Form>
  )
}
