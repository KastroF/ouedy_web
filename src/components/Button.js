import React from 'react'

export default function Button({text, onClick, disabled, loading, variant = "primary", type = "button"}) {
  return (
    <button type={type} className={`btn btn-${variant} btn-block`} onClick={onClick} disabled={disabled || loading}>
        {loading ? <span className="btn-spinner" aria-hidden="true" /> : null}
        {text}
    </button>
  )
}
