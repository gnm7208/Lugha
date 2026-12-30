import { useLayoutEffect } from 'react'
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
  useOutletContext,
  useParams,
} from 'react-router-dom'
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

/** A new page opens at its top. Going back is left alone, so the browser can restore the old position. */
function useScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0)
  }, [pathname, type])
}

export default function App() {
  useScrollToTop()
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
