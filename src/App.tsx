import { useEffect, useLayoutEffect } from 'react'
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
import { UpdateNotice } from './components/UpdateNotice'
import { findCourse } from './data'
import type { Course } from './data/types'
import { useSettings } from './lib/settings'
import { applyTheme } from './lib/theme'
import { AboutPage } from './pages/AboutPage'
import { CheckPage } from './pages/CheckPage'
import { CoursePage } from './pages/CoursePage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { ProgressPage } from './pages/ProgressPage'
import { PracticePage, ReviewPage } from './pages/ReviewPage'
import { SettingsPage } from './pages/SettingsPage'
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

/** Every page but the lessons, where a notice would get in the way. */
const Browsing = () => (
  <>
    <Outlet context={useOutletContext()} />
    <UpdateNotice />
  </>
)

export default function App() {
  useScrollToTop()
  const { theme, look } = useSettings()
  useEffect(applyTheme, [theme, look])
  return (
    <Routes>
      <Route element={<Browsing />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Route>
      <Route path="/:courseId" element={<CourseLayout />}>
        <Route element={<Browsing />}>
          <Route index element={<WithCourse page={CoursePage} />} />
          <Route path="words" element={<WithCourse page={WordsPage} />} />
          <Route path="check" element={<WithCourse page={CheckPage} />} />
        </Route>
        <Route path="lesson/:lessonId" element={<WithCourse page={LessonPage} />} />
        <Route path="review" element={<WithCourse page={ReviewPage} />} />
        <Route path="practice" element={<WithCourse page={PracticePage} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
