import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import './ToastProvider.scss'

const ToastContext = createContext(null)

const icons = {
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
    setToasts(current => current.filter(toast => toast.id !== id))
  }, [])

  const addToast = useCallback(({ title, description, variant = 'success', duration = 3600 }) => {
    const id = ++nextId.current
    setToasts(current => [...current, { id, title, description, variant }].slice(-4))
    if (duration > 0) {
      const timer = window.setTimeout(() => dismissToast(id), duration)
      timers.current.set(id, timer)
    }
    return id
  }, [dismissToast])

  useEffect(() => () => {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
        {toasts.map(toast => {
          const Icon = icons[toast.variant] ?? Info
          return (
            <section className={'toast toast--' + toast.variant} key={toast.id} role="status">
              <Icon size={18} aria-hidden="true" />
              <div className="toast__copy">
                <strong>{toast.title}</strong>
                {toast.description && <p>{toast.description}</p>}
              </div>
              <button type="button" className="toast__dismiss" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
                <X size={15} />
              </button>
            </section>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context.addToast
}

export { ToastProvider, useToast }
