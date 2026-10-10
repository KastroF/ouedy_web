import React, { useId, useState } from 'react'

// Champ à libellé flottant : le libellé remonte au focus ou dès qu'il y a une valeur.
export default function FormInput({label, placeholder, isNumber, onChange, value, Icon, password, autoFocus, onKeyDown}) {

    const id = useId()
    const [isFocused, setIsFocused] = useState(false)
    const filled = value !== undefined && value !== null && String(value) !== ""

    return (
        <div className={`field ${isFocused ? "is-focused" : ""} ${filled ? "is-filled" : ""}`}>
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                placeholder={isFocused ? placeholder : ""}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                autoFocus={autoFocus}
                type={password ? "password" : isNumber ? "tel" : "text"}
                inputMode={isNumber ? "numeric" : undefined}
                autoComplete={password ? "current-password" : "off"}
            />
            {Icon && <Icon className="field-icon" aria-hidden="true" />}
        </div>
    )
}
