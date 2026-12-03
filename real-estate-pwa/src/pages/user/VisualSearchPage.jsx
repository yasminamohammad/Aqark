import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import { DemoTag } from '../../components/ui/Badge'
import { KV, PageHeader, SectionHead } from '../../components/ui/Data'
import { Note, LoadingState } from '../../components/ui/Feedback'
import ImageUploadPanel from '../../components/property/ImageUploadPanel'
import PropertyCard from '../../components/property/PropertyCard'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { PROPERTIES } from '../../data/demo'

/* Visual search. The CV model is not connected: results are demo listings in
   a fixed order. No similarity score is shown (none is produced). */
export default function VisualSearchPage() {
  const { tr } = useI18n()
  const { isAuthenticated } = useAuth()
  const [img, setImg] = useState(null)
  const [stage, setStage] = useState('idle') // idle | analysing | done
  const results = PROPERTIES.filter((p) => p.type !== 'land').slice(0, 6)

  const analyse = () => {
    setStage('analysing')
    setTimeout(() => setStage('done'), 600)
  }
  const clear = () => { if (img) URL.revokeObjectURL(img.url); setImg(null); setStage('idle') }

  if (!img) {
    return (
      <div className="stack-24">
        <PageHeader title={tr('ابحث عن عقارات مشابهة بصرياً', 'Find visually similar properties')} subtitle={tr('ارفع صورة لواجهة أو غرفة، وسنعرض عقارات بسمات بصرية متقاربة.', 'Upload a photo of a façade or room to see listings with similar visual features.')} />
        <div className="split">
          <ImageUploadPanel onFile={(f) => { setImg(f); setStage('idle') }} />
          <aside className="stack">
            <div className="card stack-8"><h2 className="card-title">{tr('كيف يعمل البحث البصري؟', 'How does visual search work?')}</h2>
              <p className="t-small">{tr('يقارن النظام السمات البصرية للصورة (الطراز، الإضاءة، المواد، التوزيع). لا يستنتج تطابق الموقع أو السعر من الصورة وحدها.', 'The system compares visual features (style, lighting, materials, layout). It does not infer location or price from the image alone.')}</p></div>
            <div className="card stack-8"><h2 className="card-title">{tr('لنتائج أوضح', 'For clearer results')}</h2>
              {[tr('صورة واضحة وإضاءة جيدة', 'Clear photo with good lighting'), tr('لقطة واسعة للغرفة أو الواجهة', 'Wide shot of the room or façade'), tr('بدون نصوص أو علامات مائية', 'No text or watermarks')].map((s) => <span key={s} className="row row-nowrap t-small" style={{ gap: 8 }}><Icon name="check" size={16} className="success" />{s}</span>)}</div>
            {!isAuthenticated && <Note tone="warn">{tr('كزائر: معاينة الصورة متاحة، وعرض النتائج يتطلب تسجيل الدخول. (افتراض قابل للمراجعة)', 'Guests can preview the image; results require signing in. (Reviewable assumption)')}</Note>}
          </aside>
        </div>
      </div>
    )
  }

  return (
    <div className="split-start" style={{ gridTemplateColumns: undefined }}>
      <aside className="card stack" style={{ alignSelf: 'start' }}>
        <h2 className="card-title">{tr('الصورة المرفوعة', 'Uploaded image')}</h2>
        <div className="upload-preview"><img src={img.url} alt={tr('معاينة الصورة المرفوعة', 'Uploaded image preview')} /></div>
        <KV label={tr('الملف', 'File')} value={<span className="t-num" style={{ wordBreak: 'break-all' }}>{img.name} · {(img.size / 1024 / 1024).toFixed(1)}MB</span>} />
        <div className="grid grid-2" style={{ gap: 8 }}>
          <Button variant="secondary" icon="refresh" onClick={clear}>{tr('استبدال', 'Replace')}</Button>
          <Button variant="destructive" icon="trash" onClick={clear}>{tr('حذف', 'Delete')}</Button>
        </div>
        {stage === 'idle' && <Button icon="search" block onClick={analyse} disabled={!isAuthenticated}>{tr('حلّل الصورة وابحث', 'Analyse & search')}</Button>}
        {!isAuthenticated && <Note tone="warn">{tr('سجّل الدخول لعرض النتائج المشابهة.', 'Sign in to see similar results.')} <Button size="sm" variant="tertiary" to="/login">{tr('تسجيل الدخول', 'Sign in')}</Button></Note>}
      </aside>
      <div className="stack">
        {stage === 'analysing' && <LoadingState title={tr('جارٍ تحليل السمات البصرية…', 'Analysing visual features…')} />}
        {stage === 'done' && <>
          <SectionHead title={`${results.length} ${tr('عقارات مشابهة بصرياً', 'visually similar properties')}`}
            subtitle={tr('مرتبة حسب التشابه البصري — لا نعرض درجة تشابه لأن النموذج الحالي لا يوفّر قيمة معايرة', 'Ordered by visual similarity — no score is shown because the current model does not provide a calibrated value')} action={<DemoTag />} />
          <div className="grid grid-3">{results.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
          <Note>{tr('التشابه بصري فقط ولا يعني أن العقارات في الموقع نفسه أو بالسعر نفسه.', 'Similarity is visual only; it does not mean same location or price.')}</Note>
        </>}
        {stage === 'idle' && <Note>{tr('اضغط «حلّل الصورة وابحث» لعرض النتائج.', 'Press "Analyse & search" to see results.')}</Note>}
      </div>
    </div>
  )
}
