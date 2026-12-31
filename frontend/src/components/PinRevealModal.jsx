import { useState } from 'react'

export function PinRevealModal({ pinData, onClose }) {
  const [copied, setCopied] = useState(false)

  if (!pinData) return null

  async function copyPin() {
    try {
      await navigator.clipboard.writeText(String(pinData.pin))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pin-title">
      <div className="modal-card modal-card--pin">
        <span className="pill pill--warn">One-time security secret</span>
        <h3 id="pin-title">PIN for {pinData.nickname}</h3>
        <p>Save this 4-digit PIN now. For banking security, FiAPI will not show it again.</p>
        <div className="pin-box">
          <code>{pinData.pin}</code>
          <button type="button" className="btn-ghost" onClick={copyPin}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="modal-actions">
          <button type="button" onClick={onClose}>I have saved it</button>
        </div>
      </div>
    </div>
  )
}
