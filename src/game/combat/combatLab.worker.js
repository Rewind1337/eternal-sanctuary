import { runLabBatch } from './combatLab.js'

self.onmessage = ({ data: config }) => {
  try {
    const result = runLabBatch(config, {
      onProgress: (completed, total) => self.postMessage({ type: 'progress', completed, total }),
    })
    self.postMessage({ type: 'result', result })
  } catch (error) {
    self.postMessage({ type: 'error', message: error.message })
  }
}
