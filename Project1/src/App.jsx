import Header from './components/Header'
import Home from './pages/Home/Home'
import Explore from './pages/Explore/Explore'
import Search from './pages/Search/Search'
import MoodDiscovery from './pages/MoodDiscovery/MoodDiscovery'
import CafeDetails from './pages/CafeDetails/CafeDetails'
import Saved from './pages/Saved/Saved'
import Profile from './pages/Profile/Profile'
import useRoute from './hooks/useRoute'
import { AppProvider } from './context/AppContext'

function Page({ route }) {
  const { path, params, key } = route
  if (path.startsWith('/cafe/')) return <CafeDetails key={key} id={path.split('/')[2]} />
  if (path === '/explore') return <Explore key={key} params={params} />
  if (path === '/search') return <Search key={key} params={params} />
  if (path === '/mood') return <MoodDiscovery key={key} params={params} />
  if (path === '/saved') return <Saved key={key} />
  if (path === '/profile') return <Profile key={key} />
  if (path === '/' || path === '') return <Home key={key} />
  return <div className="note"><h3>Page not found</h3><p>That address does not exist.</p><a className="pill" href="#/">Back to Discover</a></div>
}

export default function App() {
  const route = useRoute()
  return (
    <AppProvider>
      <div className="wrap">
        <Header path={route.path} />
        <div className="page" key={route.key}><Page route={route} /></div>
      </div>
    </AppProvider>
  )
}
