import { useState } from 'react'

export default function SafeImage({ src, alt, className = '', icon = 'bi-image' }) {
  const [failedSrc, setFailedSrc] = useState(null)

  if (!src || failedSrc === src) {
    return (
      <div className={`image-fallback ${className}`} role="img" aria-label={alt}>
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
    )
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailedSrc(src)} />
}
