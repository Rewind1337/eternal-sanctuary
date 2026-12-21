import { useCallback, useEffect, useState } from 'react'
import { useGame } from './GameContext.js'
import { getTimestamp } from '../../utility/time.js'

export function usePlaygroundClock() {
  const { state } = useGame()
  const offset = state.playground.clockOffsetMs
  const [realNow, setRealNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setRealNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const readNow = useCallback(() => getTimestamp(offset), [offset])
  return { now: getTimestamp(offset, realNow), readNow }
}
