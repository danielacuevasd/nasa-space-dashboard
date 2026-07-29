import ApodCard from './components/apod/ApodCard'
import RoverSection from './components/mars-rover/RoverSection'
import NeoSection from './components/neows/NeoSection'
import styles from './App.module.css'

function App() {
  return (
    <>
      <a href="#main-content" className={styles.skipLink}>
        Saltar al contenido principal
      </a>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>NASA Space Dashboard</h1>
        <p className={styles.pageSubtitle}>
          Imágenes astronómicas del día, fotos de los rovers en Marte y asteroides cercanos a la
          Tierra, con datos en vivo de la NASA.
        </p>
      </header>
      <main id="main-content" className={styles.app}>
        <ApodCard />
        <RoverSection />
        <NeoSection />
      </main>
    </>
  )
}

export default App
