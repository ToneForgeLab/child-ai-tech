import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ToastHost } from './components/ToastHost'
import { BabyPage } from './pages/BabyPage'
import { HomePage } from './pages/HomePage'
import { RecordPage } from './pages/RecordPage'
import { ReportsPage } from './pages/ReportsPage'

const App = () => {
  return (
    <BrowserRouter>
      <ToastHost />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="record" element={<RecordPage />} />
          <Route path="baby" element={<BabyPage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
