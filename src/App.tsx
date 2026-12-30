import { Navigate, Outlet, Route, Routes, useOutletContext, useParams } from 'react-router-dom'
import { findCourse } from './data'
import type { Course } from './data/types'
import { CoursePage } from './pages/CoursePage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { ReviewPage } from './pages/ReviewPage'
import { WordsPage } from './pages/WordsPage'

function CourseLayout() {
  const course = findCourse(useParams().courseId)
  if (!course) return <Navigate to="/" replace />
  return (
    <div data-course={course.id} className="min-h-dvh">
      <Outlet context={course} />
    </div>
  )
}

const WithCourse = ({ page: Page }: { page: (props: { course: Course }) => React.ReactNode }) => (
  <Page course={useOutletContext<Course>()} />
)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/:courseId" element={<CourseLayout />}>
        <Route index element={<WithCourse page={CoursePage} />} />
        <Route path="lesson/:lessonId" element={<WithCourse page={LessonPage} />} />
        <Route path="review" element={<WithCourse page={ReviewPage} />} />
        <Route path="words" element={<WithCourse page={WordsPage} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
