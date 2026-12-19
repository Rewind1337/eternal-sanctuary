import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import gameReducer from './gameReducer.js'
import { createInitialGameState } from './initialGameState.js'
import { loadGame, saveGame } from './saveService.js'

const GameContext = createContext(null)

function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState)
  const [loaded, setLoaded] = useState(false)
  const [saveStatus, setSaveStatus] = useState('loading')
  const [lastSavedAt, setLastSavedAt] = useState(null)

  useEffect(() => {
    dispatch({ type: 'game/replace', payload: loadGame() })
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    setSaveStatus('saving')
    try {
      saveGame(state)
      setSaveStatus('saved')
      setLastSavedAt(Date.now())
    } catch {
      setSaveStatus('error')
    }
  }, [state, loaded])

  const resetGame = useCallback(() => dispatch({ type: 'game/reset' }), [])
  const value = useMemo(() => ({
    state,
    dispatch,
    saveStatus,
    lastSavedAt,
    resetGame,
  }), [state, saveStatus, lastSavedAt, resetGame])

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

function useGame() {
  const context = useContext(GameContext)
  if (!context) throw new Error('useGame must be used inside GameProvider')
  return context
}

export { GameProvider, useGame }
