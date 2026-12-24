import { Link, NavLink, Outlet } from 'react-router-dom'
import { useT } from '../lib/useT'
import { useOverview } from '../db/queries'
import { endOfDay } from '../lib/time'
import { isNew } from '../db/study'
import { Cami } from './Cami'
import { Icon, type IconName } from './Icon'
import { PomodoroToast } from './Pomodoro'

const TABS: { to: string; key: 'home' | 'library' | 'stats' | 'settings'; icon: IconName }[] = [
  { to: '/', key: 'home', icon: 'home' },
  { to: '/library', key: 'library', icon: 'library' },
  { to: '/stats', key: 'stats', icon: 'stats' },
  { to: '/settings', key: 'settings', icon: 'settings' },
]

const TINT_VAR: Record<string, string> = {
  mint: 'var(--mint-fg)', lilac: 'var(--lilac-fg)', sky: 'var(--sky-fg)',
  rose: 'var(--rose-fg)', butter: 'var(--butter-fg)', peach: 'var(--primary)',
}

function Sidebar() {
  const { t } = useT()
  const data = useOverview()
  const end = endOfDay(Date.now())
  return (
    <aside className="sidebar">
      <Link to="/" className="logo tip-l" data-tip={t.tip.goHome}><span><Cami pose="main" /></span>{t.appName}</Link>
      <nav className="nav" aria-label="Main">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className="tip-l" data-tip={t.tip[tab.key]}>
            <Icon name={tab.icon} small />{t.tab[tab.key]}
          </NavLink>
        ))}
      </nav>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'auto' }}>
        <span className="cap">{t.desktop.decks}</span>
        {data?.decks.map((d) => {
          const due = data.cards.filter((c) => c.deckId === d.id && !isNew(c) && c.due <= end).length
          return (
            <NavLink key={d.id} to={`/deck/${d.id}`} className="dk">
              <i style={{ background: TINT_VAR[d.tint] }} />{d.name}<em>{due || ''}</em>
            </NavLink>
          )
        })}
      </div>
      <div className="fn" style={{ marginTop: 'auto', padding: '0 10px', fontWeight: 500 }}>{t.desktop.hints}</div>
    </aside>
  )
}

function TabBar() {
  const { t } = useT()
  return (
    <div className="tabbar">
      <nav aria-label="Main">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.to === '/'}>
            <b><Icon name={tab.icon} /></b>{t.tab[tab.key]}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function Shell() {
  return (
    <div className="shell">
      <Sidebar />
      <main><Outlet /></main>
      <TabBar />
      <PomodoroToast />
    </div>
  )
}
