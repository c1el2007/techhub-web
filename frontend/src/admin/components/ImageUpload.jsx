import { useState } from 'react'
import { FormGroup, Input, Label } from 'reactstrap'
import uploadApi from '../../api/uploadApi'

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 2 * 1024 * 1024

export default function ImageUpload({ value, onChange, onBusy }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const setUploading = (next) => {
    setBusy(next)
    onBusy?.(next)
  }

  const handleFile = async (e) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setError('')
    if (!TYPES.includes(file.type) || file.size > MAX_SIZE) {
      setError('Chỉ nhận ảnh JPG, PNG, WEBP, GIF tối đa 2 MB.')
      input.value = ''
      return
    }
    setUploading(true)
    try {
      onChange(await uploadApi.image(file))
    } catch (err) {
      setError(err.userMessage || 'Tải ảnh thất bại.')
      input.value = ''
    } finally {
      setUploading(false)
    }
  }

  return (
    <FormGroup>
      <Label for="image-file">Ảnh đại diện (tải từ máy hoặc nhập đường dẫn)</Label>
      <Input id="image-file" type="file" accept={TYPES.join(',')} onChange={handleFile} disabled={busy} />
      <Input
        id="image-url"
        className="mt-2"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/images/products/... hoặc /uploads/... hoặc https://..."
        disabled={busy}
      />
      {busy && <small className="text-muted d-block mt-1">Đang tải ảnh lên...</small>}
      {error && <small className="text-danger d-block mt-1">{error}</small>}
      {value && (
        <div className="d-flex align-items-center gap-2 mt-2">
          <img src={value} alt="Xem trước" className="admin-upload-thumb" />
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange('')}>
            Gỡ ảnh
          </button>
        </div>
      )}
    </FormGroup>
  )
}
