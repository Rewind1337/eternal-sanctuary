import Playground from './playground/Playground.jsx'
import { ToastProvider } from './components/ToastProvider.jsx'

function App() {
  return (
    <ToastProvider>
      <Playground />
    </ToastProvider>
  )
}

export default App
