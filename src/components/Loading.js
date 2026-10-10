import React from 'react'
import OuedyLogo from './OuedyLogo'

export default function Loading({width, size = 44, label}) {
  return (
    <div className="loading" style={{ width: width ? "100%" : undefined }}>
       <OuedyLogo size={size} animated={false} spinning={true} />
       {label && <span>{label}</span>}
    </div>
  )
}
