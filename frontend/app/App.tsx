import { Layout } from "@/Layout"
import { Navigate, Route, Routes } from "react-router"
import { CreateProjectPage } from "./CreateProjectPage"
import { CreateQuestionnairePage } from "./CreateQuestionnairePage"
import { Project } from "./Project"
import { ProjectListPage } from "./ProjectListPage"
import { QuestionnaireDetailPage } from "./QuestionnaireDetailPage"

/**
 * This is the main entry point for the frontend application.
 */
export function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route path="/projects" element={<ProjectListPage />} />
        <Route path="/projects/new" element={<CreateProjectPage />} />
        <Route path="/projects/:id" element={<Project />} />
        <Route path="/questionnaires/new" element={<CreateQuestionnairePage />} />
        <Route path="/questionnaires/:id" element={<QuestionnaireDetailPage />} />

        <Route path="/" element={<Navigate to="/projects" />} />
      </Route>
    </Routes>
  )
}
