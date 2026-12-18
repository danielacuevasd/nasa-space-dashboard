import { useState } from 'react'
import type { MouseEvent } from 'react'
import AppHeader from './components/layout/AppHeader'
import SectionTabs from './components/layout/SectionTabs'
import ImageOfTheDayCard from './components/image-of-the-day/ImageOfTheDayCard'
import RoverSection from './components/mars-rover/RoverSection'
import HazardHighlight from './components/neows/HazardHighlight'
import NeoSection from './components/neows/NeoSection'
import SummaryStats from './components/summary/SummaryStats'
import { useActiveSection } from './hooks/useActiveSection'
import { useMediaQuery } from './hooks/useMediaQuery'
import { getToday } from './lib/date'
import { SECTIONS } from './lib/sections'
import type { SectionId } from './lib/sections'
import styles from './App.module.css'

type ContentTab = Exclude<SectionId, 'resumen'>

const SECTION_IDS = SECTIONS.map((section) => section.id)

const CONTENT_TABS = [
  { id: 'marte' as const, label: 'Marte', panelId: 'panel-marte' },
  { id: 'asteroides' as const, label: 'Asteroides', panelId: 'panel-asteroides' },
]

function App() {
  const today = getToday()
  // One date drives every section.
  const [date, setDate] = useState(today)
  const isPhone = useMediaQuery('(max-width: 760px)')
  const [tab, setTab] = useState<ContentTab>('marte')
  const activeSection = useActiveSection(SECTION_IDS, isPhone ? 'phone' : 'wide')

  // On phones the sections live in tabs: a summary card switches tab instead of scrolling.
  const navigate = (section: SectionId, event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPhone || section === 'resumen') return
    event.preventDefault()
    setTab(section)
    document.getElementById('contenido')?.scrollIntoView()
  }

  return (
    <>
      <a href="#main-content" className={styles.skipLink}>
        Saltar al contenido principal
      </a>
      <AppHeader
        date={date}
        today={today}
        onDateChange={setDate}
        activeSection={activeSection}
        showNavigation={!isPhone}
      />
      <main id="main-content" className={styles.main}>
        <h1 className="sr-only">NASA Space Dashboard</h1>
        <SummaryStats date={date} onNavigate={navigate} />

        {isPhone ? (
          <>
            <ImageOfTheDayCard date={date} />
            <div id="contenido" className={styles.tabs}>
              <SectionTabs label="Contenido" tabs={CONTENT_TABS} value={tab} onChange={setTab} />
            </div>
            <div
              id="panel-marte"
              role="tabpanel"
              aria-labelledby="tab-marte"
              hidden={tab !== 'marte'}
            >
              <RoverSection date={date} onDateChange={setDate} />
            </div>
            <div
              id="panel-asteroides"
              role="tabpanel"
              aria-labelledby="tab-asteroides"
              hidden={tab !== 'asteroides'}
            >
              <NeoSection date={date} />
            </div>
          </>
        ) : (
          <>
            <div className={styles.row}>
              <RoverSection date={date} onDateChange={setDate} className={styles.primary} />
              <aside className={styles.aside} aria-label="Destacados">
                <ImageOfTheDayCard date={date} />
                <HazardHighlight date={date} />
              </aside>
            </div>
            <NeoSection date={date} />
          </>
        )}
      </main>
    </>
  )
}

export default App
