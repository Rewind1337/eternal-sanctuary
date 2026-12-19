import Playground from './playground/Playground.jsx'
import { ToastProvider } from './components/ToastProvider.jsx'
import { GameProvider } from './game/state/GameProvider.jsx'

function App() {
  return (
    <ToastProvider>
      <GameProvider>
        <Playground />
      </GameProvider>
    </ToastProvider>
  )
}

export default App
