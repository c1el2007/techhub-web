import { Outlet } from 'react-router-dom'
import FloatingCompareBar from '../FloatingCompareBar'
import QuickViewModal from '../QuickViewModal'
import SmartAdvisorModal from '../SmartAdvisorModal'
import ToastStack from '../ToastStack'
import Footer from './Footer'
import Header from './Header'

export default function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingCompareBar />
      <QuickViewModal />
      <SmartAdvisorModal />
      <ToastStack />
    </div>
  )
}
