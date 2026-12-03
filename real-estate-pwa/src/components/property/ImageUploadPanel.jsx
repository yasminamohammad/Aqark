import { useRef, useState } from 'react'
import Icon from '../ui/Icon'
import Button from '../ui/Button'
import { useI18n } from '../../i18n/I18nProvider'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX = 10 * 1024 * 1024

/* Drag & drop / browse, preview, replace, delete, validation messages. */
export default function ImageUploadPanel({ onFile }) {
  const { tr } = useI18n()
  const input = useRef(null)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')

  const accept = (file) => {
    if (!file) return
    if (!TYPES.includes(file.type)) { setError(tr('نوع الملف غير مدعوم. استخدم JPG أو PNG أو WEBP.', 'Unsupported file type. Use JPG, PNG or WEBP.')); return }
    if (file.size > MAX) { setError(tr('حجم الملف أكبر من 10 ميغابايت.', 'File is larger than 10 MB.')); return }
    setError('')
    onFile({ file, url: URL.createObjectURL(file), name: file.name, size: file.size })
  }

  return (
    <div className={'dropzone' + (drag ? ' dragging' : '') + (error ? ' has-error' : '')}
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files?.[0]) }}>
      <span className="icon-box lg" style={{ width: 72, height: 72 }}><Icon name="upload" size={34} /></span>
      <h2 className="t-h3 heading">{tr('اسحب الصورة وأفلتها هنا', 'Drag and drop the image here')}</h2>
      <span className="muted">{tr('أو', 'or')}</span>
      <Button icon="upload" onClick={() => input.current?.click()}>{tr('اختر صورة من جهازك', 'Choose an image from your device')}</Button>
      <input ref={input} type="file" accept={TYPES.join(',')} hidden onChange={(e) => { accept(e.target.files?.[0]); e.target.value = '' }} />
      <span className="t-caption muted">{tr('JPG أو PNG أو WEBP · حتى 10 ميغابايت', 'JPG, PNG or WEBP · up to 10 MB')}</span>
      {error && <span className="t-small danger" role="alert">{error}</span>}
    </div>
  )
}
