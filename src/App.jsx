import { useEffect, useState } from 'react'
import { ThemeProvider } from './app/ThemeProvider'
import SiteHeader from './components/layout/SiteHeader'
import Footer from './components/layout/Footer'
import HomePage from './features/home/HomePage'
import QuickCalculatorPage from './features/quick-calculator/QuickCalculatorPage'
import RecordsPage from './features/records/DashboardPage'
import SemesterListPage from './features/records/SemesterListPage'
import SemesterDetailPage from './features/records/SemesterDetailPage'
import SemesterAddPage from './features/records/SemesterAddPage'
import PredictorPage from './features/predictor/PredictorPage'
import CarryoverTrackerPage from './features/carryovers/CarryoverTrackerPage'

const SEMESTER_DETAIL_ROUTE = '/records/semesters/'

export default function App() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = to => {
    window.history.pushState({}, '', to)
    setPath(to)
  }

  let Page
  if (path === '/') {
    Page = HomePage
  } else if (path === '/quick-calculate') {
    Page = QuickCalculatorPage
  } else if (path === '/predictor') {
    Page = PredictorPage
  } else if (path === '/records') {
    Page = RecordsPage
  } else if (path === '/records/semesters') {
    Page = SemesterListPage
  } else if (path === '/records/semesters/add') {
    Page = SemesterAddPage
  } else if (path.startsWith(SEMESTER_DETAIL_ROUTE)) {
    Page = SemesterDetailPage
  } else if (path === '/records/carryovers') {
    Page = CarryoverTrackerPage
  } else {
    Page = HomePage
  }

  return (
    <ThemeProvider>
      <div className="app-layout">
        <SiteHeader navigate={navigate} currentPath={path} />
        <main className="app-main">
          <Page navigate={navigate} />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  )
}
