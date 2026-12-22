import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { GameContext } from './GameContext.js'
import gameReducer from './gameReducer.js'
import { loadGame, saveGame } from './saveService.js'


function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadGame)
  const [saveStatus, setSaveStatus] = useState('loading')
  const [lastSavedAt, setLastSavedAt] = useState(null)

  useEffect(() => {
    let nextStatus = 'saved'
    let savedAt = null
    try {
      saveGame(state)
      savedAt = Date.now()
    } catch {
      nextStatus = 'error'
    }

    Promise.resolve().then(() => {
      setSaveStatus(nextStatus)
      if (savedAt !== null) setLastSavedAt(savedAt)
    })
  }, [state])

  useEffect(()=>{dispatch({type:'energy/tick'});const timer=setInterval(()=>dispatch({type:'energy/tick'}),15000);return ()=>clearInterval(timer)},[])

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


export { GameProvider }
