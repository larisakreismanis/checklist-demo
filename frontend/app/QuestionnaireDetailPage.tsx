// app/routes/QuestionnaireDetailPage.tsx

import { trpc } from "@/lib/trpc"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "react-router" // use dom version to avoid TS weirdness
import { Heading, Subheading } from "./Heading"

export function QuestionnaireDetailPage() {
  const { id } = useParams()
  const { data: questionnaire } = useQuery(trpc.questionnaires.get.queryOptions({ id: id! }))

  if (!id) return <div>Missing questionnaire id</div>
  if (!questionnaire) return <div>Questionnaire not found</div>

  const createdAt = new Date(questionnaire.createdAt).toLocaleString()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0">
        <Heading>Questionnaire</Heading>
        <div className="text-sm text-muted-foreground -mt-2">
          ID [{questionnaire.id}] created {createdAt}
        </div>
      </div>

      <div className="flex flex-col gap-4 mt-4">
        <section className="flex flex-col gap-2">
          <Subheading>Work types</Subheading>
          <FieldList values={questionnaire.workTypes} emptyLabel="None selected" />
        </section>

        <section className="flex flex-col gap-2">
          <Subheading>Interior work details</Subheading>
          <FieldList values={questionnaire.interiorWorkDetails ?? []} emptyLabel="None" />
        </section>

        <section className="flex flex-col gap-2">
          <Subheading>Exterior work details</Subheading>
          <FieldList values={questionnaire.exteriorWorkDetails ?? []} emptyLabel="None" />
        </section>

        <section className="flex flex-col gap-2">
          <Subheading>Property addition</Subheading>
          <div className="text-sm">{questionnaire.propertyAdditionDetail ?? "None"}</div>
        </section>
      </div>
    </div>
  )
}

function FieldList({ values, emptyLabel }: { values: string[]; emptyLabel: string }) {
  if (!values || values.length === 0) {
    return <div className="text-sm">{emptyLabel}</div>
  }
  return (
    <ul className="list-disc pl-5 text-sm">
      {values.map((v) => (
        <li key={v}>{v}</li>
      ))}
    </ul>
  )
}
