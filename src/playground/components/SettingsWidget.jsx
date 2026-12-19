import { useEffect, useRef, useState } from 'react'
import { SlidersHorizontal, ShieldCheck, Database } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Modal from '../../components/Modal.jsx'
import Paper from '../../components/Paper.jsx'
import Tabs from '../../components/Tabs.jsx'
import Badge from '../../components/Badge.jsx'
import { useGame } from '../../game/state/GameContext.js'
import { parseGameSave, serializeGameSave } from '../../game/state/saveService.js'
import { useToast } from '../../components/ToastContext.js'
import './SettingsWidget.scss'

const defaultSettings = {
  musicEnabled: true,
  soundEnabled: true,
  masterVolume: 70,
  reducedMotion: false,
  confirmBeforeSpend: true,
  battleSpeed: '1×',
}

function readSettings() {
  try {
    const saved = window.localStorage.getItem('eternal-sanctuary-settings')
    if (!saved) return defaultSettings
    const parsed = JSON.parse(saved)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? { ...defaultSettings, ...parsed }
      : defaultSettings
  } catch {
    return defaultSettings
  }
}

const settingsTabs = ['General', 'Audio', 'Gameplay', 'Data']

function SettingsWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('General')
  const [settings, setSettings] = useState(readSettings)
  const [lastSaved, setLastSaved] = useState('')
  const importFileRef = useRef(null)
  const addToast = useToast()
  const { state, dispatch, saveStatus, lastSavedAt } = useGame()

  useEffect(() => {
    try {
      window.localStorage.setItem('eternal-sanctuary-settings', JSON.stringify(settings))
    } catch {
      // The settings remain usable for the current session if storage is unavailable.
    }
  }, [settings])

  function updateSetting(key, value) {
    setSettings(current => ({ ...current, [key]: value }))
  }

  function saveSettings() {
    try {
      window.localStorage.setItem('eternal-sanctuary-settings', JSON.stringify(settings))
      setLastSaved(new Date().toLocaleTimeString())
      addToast({ title: 'Preferences saved', description: 'Your settings are stored in this browser.' })
    } catch {
      addToast({ title: 'Could not save preferences', description: 'Browser storage is unavailable in this session.', variant: 'warning' })
    }
  }

  function resetSettings() {
    setSettings(defaultSettings)
    setLastSaved('')
    addToast({ title: 'Preferences reset', description: 'Default settings have been restored.' })
  }

  function exportGameData() {
    try {
      const blob = new Blob([serializeGameSave(state)], { type: 'application/json' })
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = 'eternal-sanctuary-save-' + new Date().toISOString().slice(0, 10) + '.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000)
      addToast({ title: 'Save backup exported', description: 'A JSON backup of your current local game has been downloaded.' })
    } catch {
      addToast({ title: 'Could not export save', description: 'The browser could not create the save backup.', variant: 'warning' })
    }
  }

  async function importGameData(event) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('The selected save file is larger than expected.')
      const importedState = parseGameSave(await file.text())
      if (!window.confirm('Importing this save replaces the current local game in this browser. Continue?')) return
      dispatch({ type: 'game/replace', payload: importedState })
      addToast({ title: 'Save imported', description: 'The validated save is now active in this browser.' })
    } catch (error) {
      addToast({
        title: 'Could not import save',
        description: error instanceof Error ? error.message : 'The selected file could not be read.',
        variant: 'warning',
      })
    } finally {
      event.target.value = ''
    }
  }

  return (
    <>
      <Button className="town-hud__settings" variant="hud" icon={<SlidersHorizontal size={17} />} onClick={() => setIsOpen(true)}>
        Settings
      </Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} eyebrow="SANCTUARY PREFERENCES" title="Settings" description="Adjust local presentation and gameplay preferences." size="large">
        <div className="settings-modal">
          <Tabs tabs={settingsTabs} value={activeTab} onChange={setActiveTab} ariaLabel="Settings categories" />
          {activeTab === 'General' && <div className="settings-section">
            <Paper tone="soft" className="settings-option"><div><strong>Reduced motion</strong><small>Prefer calmer transitions and fewer animated effects.</small></div><input type="checkbox" checked={settings.reducedMotion} onChange={event => updateSetting('reducedMotion', event.target.checked)} /></Paper>
            <Paper tone="soft" className="settings-option"><div><strong>Confirm before spending</strong><small>Show a confirmation step before spending rare resources.</small></div><input type="checkbox" checked={settings.confirmBeforeSpend} onChange={event => updateSetting('confirmBeforeSpend', event.target.checked)} /></Paper>
          </div>}
          {activeTab === 'Audio' && <div className="settings-section">
            <Paper tone="soft" className="settings-option"><div><strong>Music</strong><small>Background music preference.</small></div><input type="checkbox" checked={settings.musicEnabled} onChange={event => updateSetting('musicEnabled', event.target.checked)} /></Paper>
            <Paper tone="soft" className="settings-option"><div><strong>Sound effects</strong><small>Interface and gameplay sound effects.</small></div><input type="checkbox" checked={settings.soundEnabled} onChange={event => updateSetting('soundEnabled', event.target.checked)} /></Paper>
            <Paper tone="soft" className="settings-volume"><div><strong>Master volume</strong><span>{settings.masterVolume}%</span></div><input type="range" min="0" max="100" value={settings.masterVolume} onChange={event => updateSetting('masterVolume', Number(event.target.value))} /></Paper>
          </div>}
          {activeTab === 'Gameplay' && <div className="settings-section">
            <Paper tone="soft" className="settings-option"><div><strong>Default battle speed</strong><small>Initial speed used by the battle presentation.</small></div><Tabs tabs={['1×', '2×']} value={settings.battleSpeed} onChange={value => updateSetting('battleSpeed', value)} size="small" /></Paper>
            <p className="settings-note">These are local preferences. The real combat engine and unlock rules for additional speeds are not implemented yet.</p>
          </div>}
          {activeTab === 'Data' && <div className="settings-section">
            <Paper tone="soft" className="settings-data-card"><Database size={22}/><div><strong>Browser preferences</strong><p>Preferences are saved separately. Player profile, resources, heroes and campaign progress are saved locally in this browser; cloud synchronisation is not connected.</p><Badge variant={saveStatus === "error" ? "gold" : "neutral"}>Game save: {saveStatus}</Badge>{lastSavedAt && <small>Last game save: {new Date(lastSavedAt).toLocaleTimeString()}</small>}{lastSaved && <small>Preferences saved: {lastSaved}</small>}</div></Paper>
            <Paper tone="soft" className="settings-data-card"><ShieldCheck size={22}/><div><strong>Local save backup</strong><p>Export a JSON backup or import a previous backup. Importing replaces the current local game; files are checked against the supported save version before loading.</p><div className="settings-data-actions"><Button size="small" onClick={exportGameData}>Export save</Button><Button size="small" variant="secondary" onClick={() => importFileRef.current?.click()}>Import save</Button><input ref={importFileRef} type="file" accept=".json,application/json" hidden onChange={importGameData} /></div><small>Backups stay on your device unless you choose where to store or share the downloaded file. No cloud sync is used.</small></div></Paper>
            <Paper tone="soft" className="settings-data-card"><ShieldCheck size={22}/><div><strong>Save data status</strong><p>This version stores a versioned game save in this browser. Cloud synchronisation and cross-device saves are not connected.</p><Button size="small" variant="quiet" onClick={() => window.dispatchEvent(new Event("eternal-sanctuary:replay-tutorial"))}>Replay introduction</Button></div></Paper>
          </div>}
          <div className="settings-modal__footer"><Button variant="quiet" onClick={resetSettings}>Reset defaults</Button><Button onClick={saveSettings}>Save preferences</Button></div>
        </div>
      </Modal>
    </>
  )
}

export default SettingsWidget
