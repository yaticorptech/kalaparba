import ApplyStrip from './components/ApplyStrip'
import BottomNav from './components/BottomNav'
import Header from './components/Header'
import Intro from './components/Intro'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import Bands from './sections/Bands'
import About from './sections/About'
import Highlights from './sections/Highlights'
import Record from './sections/Record'
import Apply from './sections/Apply'
import Mehendi from './sections/Mehendi'
import Rangoli from './sections/Rangoli'
import Stall from './sections/Stall'
import Programme from './sections/Programme'
import Gallery from './sections/Gallery'
import PressBrochure from './sections/PressBrochure'
import Visit from './sections/Visit'
import Footer from './sections/Footer'
import { ApplyProvider } from './apply/ApplyProvider'
import LaunchGate from './launch/LaunchGate'
import { AccentProvider } from './lib/accent'
import { LangProvider } from './lib/lang'

export default function App() {
  return (
    <LangProvider>
      <AccentProvider>
        {/* Before the website is launched, visitors see the launch screen instead of everything inside. */}
        <LaunchGate>
        <ApplyProvider>
        <div className="relative overflow-x-clip">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-ink"
          >
            Skip to content
          </a>
          <Intro />
          <ScrollProgress />
          <Header />
          <main id="main">
            <Hero />
            <Bands />
            <About />
            <Highlights />
            <Record />
            <Apply />
            <Mehendi />
            <Rangoli />
            <Stall />
            <Programme />
            <Gallery />
            <PressBrochure />
            <Visit />
          </main>
          <Footer />
          <ApplyStrip />
          <BottomNav />
        </div>
        </ApplyProvider>
        </LaunchGate>
      </AccentProvider>
    </LangProvider>
  )
}
