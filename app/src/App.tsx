import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { DeckPage } from './pages/DeckPage'
import { Editor } from './pages/Editor'
import { Home } from './pages/Home'
import { Practice } from './pages/Practice'
import { Print } from './pages/Print'
import { Library } from './pages/Library'
import { Exam } from './pages/Exam'
import { Settings } from './pages/Settings'
import { Stats } from './pages/Stats'
import { Study } from './pages/Study'

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="library" element={<Library />} />
          <Route path="deck/:id" element={<DeckPage />} />
          <Route path="stats" element={<Stats />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="study" element={<Study />} />
        <Route path="practice" element={<Practice />} />
        <Route path="exam/:id" element={<Exam />} />
        <Route path="print/:id" element={<Print />} />
        <Route path="editor" element={<Editor />} />
      </Routes>
    </HashRouter>
  )
}
