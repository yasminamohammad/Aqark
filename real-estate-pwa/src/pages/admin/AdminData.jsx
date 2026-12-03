/* Admin: property data + record review, data sources, pipeline, currency,
   AI models, monitoring, audit log. Unsupported controls are disabled and
   tagged Demo — never presented as real. */
import { useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import Badge, { DemoTag } from '../../components/ui/Badge'
import { DataTable, KpiCard, KV, SearchInput, SectionHead } from '../../components/ui/Data'
import { ConfirmDialog, Note } from '../../components/ui/Feedback'
import { TextField, SelectField } from '../../components/ui/Form'
import { LineChart } from '../../components/ui/Charts'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/AppDataContext'
import { ADMIN_RECORDS, AI_MODELS, AUDIT_LOG, DATA_SOURCES, FX_HISTORY, FX_TREND, MODEL_VERSIONS, PIPELINE_RUNS, PIPELINE_STAGES, SERVICES, SOURCES, SYSTEM_LOGS } from '../../data/demo'
import { storage } from '../../services/storage'
import { NotFoundPage } from '../system/SystemPages'

const processingBadge = (p, tr) => ({
  clean: <Badge tone="available">{tr('منظّف', 'Clean')}</Badge>,
  missing: <Badge tone="uncertain">{tr('حقول ناقصة', 'Missing fields')}</Badge>,
  failed: <Badge tone="error">{tr('فشل الاستخراج', 'Extraction failed')}</Badge>,
  duplicate: <Badge tone="uncertain">{tr('مكرر محتمل', 'Possible duplicate')}</Badge>,
}[p])
const statusBadge = (s, tr) => ({
  published: <Badge tone="sale">{tr('منشور', 'Published')}</Badge>,
  pending: <Badge tone="neutral">{tr('بانتظار المراجعة', 'Pending review')}</Badge>,
  rejected: <Badge tone="sold">{tr('مرفوض', 'Rejected')}</Badge>,
}[s])

function useRecords() {
  const [records, setRecords] = useState(() => storage.get('adminRecords', ADMIN_RECORDS))
  return [records, (r) => { setRecords(r); storage.set('adminRecords', r) }]
}

export function AdminProperties() {
  const { tr, lang, num, date } = useI18n()
  const [records] = useRecords()
  const [q, setQ] = useState('')
  const [f, setF] = useState('all')
  const list = records.filter((r) => (f === 'all' || r.status === f) && (r.id + r.title[lang]).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="stack-24">
      <div className="grid grid-4">
        <KpiCard label={tr('إجمالي السجلات', 'Total records')} value={num(12480)} icon="database" />
        <KpiCard label={tr('بانتظار المراجعة', 'Pending review')} value={num(214)} icon="clock" />
        <KpiCard label={tr('مكتملة الحقول', 'Complete fields')} value="81%" icon="check" />
        <KpiCard label={tr('مرفوضة', 'Rejected')} value={num(96)} icon="x" />
      </div>
      <div className="table-toolbar">
        <div className="row">
          <SearchInput value={q} onChange={setQ} placeholder={tr('ابحث برقم السجل أو المنطقة…', 'Search by record ID or area…')} />
          <div className="chips">{[['all', tr('الكل', 'All')], ['pending', tr('بانتظار المراجعة', 'Pending')], ['published', tr('منشور', 'Published')], ['rejected', tr('مرفوض', 'Rejected')]].map(([k, l]) => <button key={k} type="button" className={'chip' + (f === k ? ' active' : '')} onClick={() => setF(k)}>{l}</button>)}</div>
        </div>
      </div>
      <DataTable rows={list} caption={tr('السجلات العقارية', 'Property records')} empty={<span className="muted">{tr('لا توجد سجلات مطابقة.', 'No matching records.')}</span>} columns={[
        { key: 'id', label: tr('رقم السجل', 'Record ID'), render: (r) => <span className="t-num cell-strong">{r.id}</span> },
        { key: 'title', label: tr('العنوان', 'Title'), render: (r) => r.title[lang] },
        { key: 'source', label: tr('المصدر', 'Source'), render: (r) => <span className="t-small">{SOURCES[r.source][lang]}</span> },
        { key: 'observedAt', label: tr('تاريخ الرصد', 'Observed'), render: (r) => <span className="t-num">{date(r.observedAt)}</span> },
        { key: 'completeness', label: tr('اكتمال الحقول', 'Completeness'), render: (r) => <span className="t-num">{r.completeness}%</span> },
        { key: 'processing', label: tr('المعالجة', 'Processing'), render: (r) => processingBadge(r.processing, tr) },
        { key: 'status', label: tr('الحالة', 'Status'), render: (r) => statusBadge(r.status, tr) },
        { key: 'act', label: '', render: (r) => <Button size="sm" variant="secondary" icon="eye" to={`/admin/properties/${r.id}`}>{tr('مراجعة', 'Review')}</Button> },
      ]} />
    </div>
  )
}

export function AdminRecordReview({ params }) {
  const { tr, lang, date } = useI18n()
  const { navigate } = useRouter()
  const toast = useToast()
  const [records, setRecords] = useRecords()
  const r = records.find((x) => x.id === params.id)
  const [values, setValues] = useState(() => (r ? { ...r.extracted } : {}))
  const [rejectOpen, setRejectOpen] = useState(false)
  if (!r) return <NotFoundPage embedded />
  const labels = { type: tr('نوع العقار', 'Type'), city: tr('المدينة', 'City'), district: tr('المنطقة', 'District'), area: tr('المساحة', 'Area'), rooms: tr('الغرف', 'Rooms'), price: tr('السعر', 'Price'), currency: tr('العملة', 'Currency'), age: tr('عمر البناء', 'Building age') }
  const setStatus = (status, msg) => { setRecords(records.map((x) => (x.id === r.id ? { ...x, status, extracted: values } : x))); toast.success(msg); navigate('/admin/properties') }
  return (
    <div className="stack-24">
      <div className="grid grid-2">
        <div className="card stack">
          <h2 className="card-title">{tr('النص الخام من المصدر', 'Raw source text')}</h2>
          <div className="note" style={{ display: 'block' }}>{r.raw}</div>
          <KV label={tr('المصدر', 'Source')} value={SOURCES[r.source][lang]} />
          <KV label={tr('تاريخ الرصد', 'Observed')} value={<span className="t-num">{date(r.observedAt)}</span>} />
          <KV label={tr('الحالة الحالية', 'Current status')} value={statusBadge(r.status, tr)} />
        </div>
        <div className="card stack">
          <h2 className="card-title">{tr('القيم المستخرجة', 'Extracted values')}</h2>
          <div className="form-grid">
            {Object.keys(labels).map((k) => (
              <TextField key={k} label={labels[k]} value={values[k] || ''} onChange={(e) => setValues({ ...values, [k]: e.target.value })}
                error={!values[k] ? tr('غير موجود في النص', 'Not found in text') : ''} />
            ))}
          </div>
          <div className="row">
            <Button icon="check" onClick={() => setStatus('published', tr('تم اعتماد السجل ونشره.', 'Record approved and published.'))}>{tr('اعتماد ونشر', 'Approve & publish')}</Button>
            <Button variant="secondary" onClick={() => { setRecords(records.map((x) => (x.id === r.id ? { ...x, extracted: values } : x))); toast.success(tr('تم حفظ التعديلات.', 'Changes saved.')) }}>{tr('حفظ التعديلات', 'Save changes')}</Button>
            <Button variant="destructive" icon="x" onClick={() => setRejectOpen(true)}>{tr('رفض السجل', 'Reject record')}</Button>
          </div>
        </div>
      </div>
      <Note>{tr('أي تعديل يدوي على قيمة مستخرجة يُوثّق باسم المدير ووقته (Audit) إن كان Backend يدعم ذلك.', 'Any manual edit to an extracted value is recorded with admin name and time (audit) where the backend supports it.')}</Note>
      <ConfirmDialog open={rejectOpen} title={tr(`رفض السجل ${r.id}؟`, `Reject record ${r.id}?`)} confirmLabel={tr('تأكيد الرفض', 'Confirm rejection')}
        changes={[{ icon: 'x', tone: 'bad', text: tr('لن يظهر السجل للمستخدمين', 'The record will not be shown to users') }, { icon: 'check', tone: 'good', text: tr('يبقى محفوظاً ويمكن إعادة مراجعته', 'It stays stored and can be reviewed again') }]}
        onCancel={() => setRejectOpen(false)} onConfirm={() => setStatus('rejected', tr('تم رفض السجل.', 'Record rejected.'))} />
    </div>
  )
}

export function AdminDataSources() {
  const { tr, lang, date } = useI18n()
  const resultBadge = (r) => ({ success: <Badge tone="available">{tr('نجح', 'Succeeded')}</Badge>, partial: <Badge tone="uncertain">{tr('نجح جزئياً', 'Partial')}</Badge>, failed: <Badge tone="error">{tr('فشل — مهلة', 'Failed — timeout')}</Badge>, none: <Badge tone="neutral">—</Badge> }[r])
  const statusB = (s) => ({ active: <Badge tone="available">{tr('نشط', 'Active')}</Badge>, warning: <Badge tone="uncertain">{tr('تحذير', 'Warning')}</Badge>, paused: <Badge tone="sold">{tr('متوقف', 'Paused')}</Badge> }[s])
  return (
    <div className="stack-24">
      <div className="table-toolbar"><SectionHead title={tr('مصادر جمع البيانات', 'Data collection sources')} action={<DemoTag />} />
        <Button variant="secondary" icon="plus" demoDisabled title={tr('غير مدعوم في Backend بعد', 'Not supported by the backend yet')}>{tr('إضافة مصدر (Demo)', 'Add source (Demo)')}</Button></div>
      <DataTable rows={DATA_SOURCES} caption={tr('المصادر', 'Sources')} columns={[
        { key: 'name', label: tr('المصدر', 'Source'), render: (s) => <span className="cell-strong">{s.name[lang]}</span> },
        { key: 'kind', label: tr('النوع', 'Type') },
        { key: 'status', label: tr('الحالة', 'Status'), render: (s) => statusB(s.status) },
        { key: 'lastRun', label: tr('آخر تشغيل', 'Last run'), render: (s) => <span className="t-num">{date(s.lastRun, true)}</span> },
        { key: 'result', label: tr('النتيجة', 'Result'), render: (s) => resultBadge(s.result) },
        { key: 'records', label: tr('السجلات', 'Records'), render: (s) => <span className="t-num">{s.records ?? '—'}</span> },
        { key: 'schedule', label: tr('التكرار', 'Schedule'), render: (s) => s.schedule[lang] },
      ]} />
      <Note tone="warn">{tr('أزرار الإضافة والتعديل معطّلة ومعلّمة Demo إلى أن يدعمها Backend. لا نعرض تحكماً غير قابل للتنفيذ كأنه حقيقي.', 'Add/edit controls are disabled and tagged Demo until the backend supports them. Non-functional controls are never presented as real.')}</Note>
    </div>
  )
}

export function AdminPipeline() {
  const { tr, lang, num, date } = useI18n()
  const sB = (s) => ({ success: <Badge tone="available">{tr('اكتمل', 'Completed')}</Badge>, warning: <Badge tone="uncertain">{tr('اكتمل بتحذيرات', 'Completed with warnings')}</Badge>, failed: <Badge tone="error">{tr('فشل', 'Failed')}</Badge> }[s])
  return (
    <div className="stack-24">
      <div className="grid grid-5">
        {PIPELINE_STAGES.map((s) => (
          <div key={s.key} className="card card-tight stack-8">
            <span className="t-label muted">{s[lang]}</span>
            <strong className="t-kpi heading">{num(s.count)}</strong>
            <span><Badge tone={s.ok ? 'available' : 'uncertain'}>{s.ok ? tr('سليم', 'Healthy') : tr('تحذيرات', 'Warnings')}</Badge></span>
          </div>
        ))}
      </div>
      <SectionHead title={tr('سجل عمليات التشغيل', 'Run history')} subtitle={tr('آخر 5 تشغيلات — لا يوجد تشغيل حي في وضع Demo', 'Last 5 runs — no live run in demo mode')} action={<DemoTag />} />
      <DataTable rows={PIPELINE_RUNS} caption={tr('عمليات التشغيل', 'Runs')} columns={[
        { key: 'id', label: tr('رقم التشغيل', 'Run ID'), render: (r) => <span className="t-num cell-strong">{r.id}</span> },
        { key: 'start', label: tr('البدء', 'Started'), render: (r) => <span className="t-num">{date(r.start, true)}</span> },
        { key: 'minutes', label: tr('المدة', 'Duration'), render: (r) => <span className="t-num">{r.minutes} {tr('د', 'min')}</span> },
        { key: 'extracted', label: tr('مستخرج', 'Extracted'), render: (r) => <span className="t-num">{r.extracted}</span> },
        { key: 'processed', label: tr('معالج', 'Processed'), render: (r) => <span className="t-num">{r.processed}</span> },
        { key: 'errors', label: tr('أخطاء', 'Errors'), render: (r) => <span className="t-num">{r.errors}</span> },
        { key: 'status', label: tr('الحالة', 'Status'), render: (r) => sB(r.status) },
      ]} />
    </div>
  )
}

export function AdminCurrency() {
  const { tr, num, date } = useI18n()
  const toast = useToast()
  const [history, setHistory] = useState(() => storage.get('adminFx', FX_HISTORY))
  const [form, setForm] = useState({ base: 'USD', value: '', source: '', at: '' })
  const [errors, setErrors] = useState({})
  const [confirm, setConfirm] = useState(null)
  const [editIdx, setEditIdx] = useState(null)
  const validate = () => {
    const e = {}
    if (!Number(form.value) || Number(form.value) <= 0) e.value = tr('أدخل قيمة رقمية صحيحة', 'Enter a valid number')
    if (!form.source.trim()) e.source = tr('المصدر مطلوب', 'Source is required')
    setErrors(e); return !Object.keys(e).length
  }
  const apply = () => {
    const rec = { at: form.at || new Date().toISOString(), base: form.base, value: Number(form.value), source: form.source, by: 'admin' }
    const next = confirm.edit != null ? history.map((h, i) => (i === confirm.edit ? rec : h)) : [rec, ...history]
    setHistory(next); storage.set('adminFx', next)
    setForm({ base: 'USD', value: '', source: '', at: '' }); setConfirm(null)
    toast.success(tr('تم حفظ سجل سعر الصرف وتوثيقه.', 'Exchange-rate record saved and logged.'))
  }
  return (
    <div className="split split-360">
      <div className="stack-24">
        <LineChart title="USD → SYP" values={FX_TREND} color="gold" note={tr('بيانات تجريبية', 'Demo data')} />
        <DataTable rowKey="at" rows={history.map((h, i) => ({ ...h, i, at: h.at + i }))} caption={tr('سجل أسعار الصرف', 'Exchange-rate history')} columns={[
          { key: 'at', label: tr('الوقت', 'Time'), render: (h) => <span className="t-num">{date(history[h.i].at, true)}</span> },
          { key: 'base', label: tr('العملة', 'Currency') },
          { key: 'value', label: tr('القيمة', 'Value'), render: (h) => <span className="t-num cell-strong">{num(h.value)}</span> },
          { key: 'source', label: tr('المصدر', 'Source'), render: (h) => (h.source === 'demo' ? tr('مصدر تجريبي', 'Demo source') : h.source) },
          { key: 'by', label: tr('أُدخل بواسطة', 'Entered by'), render: (h) => (h.by === 'admin' ? tr('مدير النظام', 'Administrator') : tr('آلي', 'Automatic')) },
          { key: 'act', label: '', render: (h) => <Button size="sm" variant="tertiary" onClick={() => { setForm({ base: h.base, value: String(h.value), source: h.source === 'demo' ? '' : h.source, at: history[h.i].at }); setConfirm(null); window.scrollTo(0, 0); setEditIdx(h.i) }}>{tr('تعديل', 'Edit')}</Button> },
        ]} />
      </div>
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (validate()) setConfirm({ edit: editIdx }) }}>
        <div className="row-between"><h2 className="card-title">{editIdx != null ? tr('تعديل سجل', 'Edit record') : tr('إضافة سجل', 'Add record')}</h2><DemoTag label={tr('مخطط في Backend', 'Planned in backend')} /></div>
        <SelectField label={tr('العملة', 'Currency')} value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value })} options={[{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }]} />
        <TextField label={tr('القيمة بالليرة', 'Value in SYP')} required inputMode="numeric" value={form.value} error={errors.value} onChange={(e) => setForm({ ...form, value: e.target.value.replace(/[^\d.]/g, '') })} />
        <TextField label={tr('المصدر', 'Source')} required value={form.source} error={errors.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
        <TextField label={tr('وقت السعر', 'Rate time')} type="datetime-local" value={form.at ? form.at.slice(0, 16) : ''} onChange={(e) => setForm({ ...form, at: e.target.value })} />
        <Button type="submit" icon="check" block>{tr('حفظ السجل', 'Save record')}</Button>
        <p className="t-caption muted">{tr('يظهر هذا النموذج لأن الوظيفة مخططة في Backend. كل تعديل يحتاج تأكيداً.', 'Shown because this function is planned in the backend. Every change requires confirmation.')}</p>
      </form>
      <ConfirmDialog open={!!confirm} tone="primary" title={tr('تأكيد حفظ سجل سعر الصرف', 'Confirm exchange-rate record')} confirmLabel={tr('حفظ', 'Save')}
        changes={[{ icon: 'currency', text: `1 ${form.base} = ${num(Number(form.value))} SYP` }, { icon: 'alert', tone: 'bad', text: tr('ستُستخدم القيمة في التقييمات الجديدة فوراً', 'The value will be used for new valuations immediately') }, { icon: 'file', text: tr('يُسجّل الإجراء في سجل التدقيق', 'The action is audit-logged') }]}
        onCancel={() => setConfirm(null)} onConfirm={() => { apply(); setEditIdx(null) }} />
    </div>
  )
}

export function AdminModels() {
  const { tr, lang, date } = useI18n()
  return (
    <div className="stack-24">
      <div className="grid grid-2">
        {AI_MODELS.map((m) => (
          <div key={m.id} className="card stack-8">
            <div className="row-between"><span className="row"><span className="icon-box"><Icon name={m.icon} size={20} /></span><h2 className="card-title">{m.name[lang]}</h2></span><Badge tone="available">{tr('يعمل', 'Running')}</Badge></div>
            <KV label={tr('الإصدار', 'Version')} value={<span className="t-num">{m.version}</span>} />
            <KV label={tr('تاريخ التحديث', 'Updated')} value={<span className="t-num">{date(m.updatedAt)}</span>} />
            {m.metrics.map(([k, v]) => <KV key={typeof k === 'string' ? k : k.en} label={typeof k === 'string' ? k : k[lang]} value={<span className="t-num">{v}</span>} />)}
            <span className="row"><DemoTag /><span className="t-caption muted">{tr('مقاييس تجريبية — تُستبدل بمخرجات التقييم الفعلية', 'Demo metrics — replace with real evaluation output')}</span></span>
            <div className="row">
              <Button variant="secondary" size="sm" icon="refresh" demoDisabled title={tr('غير مدعوم حالياً', 'Not supported yet')}>{tr('إعادة التدريب', 'Retrain')}</Button>
              <Button variant="secondary" size="sm" icon="upload" demoDisabled title={tr('غير مدعوم حالياً', 'Not supported yet')}>{tr('نشر إصدار', 'Deploy version')}</Button>
            </div>
          </div>
        ))}
      </div>
      <Note tone="warn">{tr('أوامر التدريب والنشر معطّلة لأنها غير مدعومة حالياً في النظام. لا نعرض «نسبة ثقة» للمستخدم ما لم تكن معايرة.', 'Training and deployment commands are disabled because they are not supported yet. No "confidence score" is shown to users unless calibrated.')}</Note>
      <DataTable rowKey="k" rows={MODEL_VERSIONS.map((v, i) => ({ ...v, k: i }))} caption={tr('الإصدارات', 'Versions')} columns={[
        { key: 'version', label: tr('الإصدار', 'Version'), render: (v) => <span className="t-num cell-strong">{v.version}</span> },
        { key: 'model', label: tr('النموذج', 'Model'), render: (v) => v.model[lang] },
        { key: 'date', label: tr('التاريخ', 'Date'), render: (v) => <span className="t-num">{date(v.date)}</span> },
        { key: 'metric', label: tr('المقياس الرئيسي', 'Main metric'), render: (v) => <span className="t-num">{v.metric}</span> },
        { key: 'status', label: tr('الحالة', 'Status'), render: (v) => <Badge tone={v.status === 'active' ? 'available' : 'neutral'}>{v.status === 'active' ? tr('مفعّل', 'Active') : tr('مؤرشف', 'Archived')}</Badge> },
      ]} />
    </div>
  )
}

export function AdminMonitoring() {
  const { tr, lang, date } = useI18n()
  const toast = useToast()
  const [level, setLevel] = useState('all')
  const [q, setQ] = useState('')
  const logs = useMemo(() => SYSTEM_LOGS.filter((l) => (level === 'all' || l.level === level) && (l.message + l.id).toLowerCase().includes(q.toLowerCase())), [level, q])
  const svc = { ok: ['available', tr('سليم', 'Healthy')], slow: ['uncertain', tr('بطء', 'Slow')], down: ['error', tr('غير متصل', 'Down')] }
  const lvl = { error: ['error', tr('خطأ', 'Error')], warning: ['uncertain', tr('تحذير', 'Warning')], info: ['neutral', tr('معلومة', 'Info')] }
  return (
    <div className="stack-24">
      <div className="grid grid-5">{SERVICES.map((s) => <div key={s.key} className="card card-tight stack-8"><span className="t-label muted">{s[lang]}</span><span><Badge tone={svc[s.status][0]}>{svc[s.status][1]}</Badge></span></div>)}</div>
      <div className="table-toolbar">
        <div className="row">
          <SearchInput value={q} onChange={setQ} placeholder={tr('ابحث في السجلات…', 'Search logs…')} />
          <div className="chips">{[['all', tr('الكل', 'All')], ['error', tr('خطأ', 'Error')], ['warning', tr('تحذير', 'Warning')], ['info', tr('معلومة', 'Info')]].map(([k, l]) => <button key={k} type="button" className={'chip' + (level === k ? ' active' : '')} onClick={() => setLevel(k)}>{l}</button>)}</div>
        </div>
        <Button variant="secondary" icon="refresh" onClick={() => toast.info(tr('تم التحديث (بيانات تجريبية)', 'Refreshed (demo data)'))}>{tr('تحديث', 'Refresh')}</Button>
      </div>
      <DataTable rows={logs} caption={tr('سجلات النظام', 'System logs')} empty={<span className="muted">{tr('لا توجد سجلات مطابقة.', 'No matching logs.')}</span>} columns={[
        { key: 'at', label: tr('الوقت', 'Time'), render: (l) => <span className="t-num">{date(l.at, true)}</span> },
        { key: 'level', label: tr('المستوى', 'Level'), render: (l) => <Badge tone={lvl[l.level][0]}>{lvl[l.level][1]}</Badge> },
        { key: 'service', label: tr('الخدمة', 'Service'), render: (l) => l.service[lang] },
        { key: 'message', label: tr('الرسالة', 'Message'), render: (l) => <span className="t-num" style={{ unicodeBidi: 'plaintext' }}>{l.message}</span> },
        { key: 'id', label: tr('المعرّف', 'ID'), render: (l) => <span className="t-num">{l.id}</span> },
      ]} />
    </div>
  )
}

export function AdminActivity() {
  const { tr, lang, date } = useI18n()
  const actions = { disableUser: ['error', tr('تعطيل حساب', 'Disable account')], editFx: ['uncertain', tr('تعديل سعر صرف', 'Edit exchange rate')], approveRecord: ['available', tr('اعتماد سجل', 'Approve record')], rejectRecord: ['sold', tr('رفض سجل', 'Reject record')] }
  return (
    <div className="stack-24">
      <Note tone="warn">{tr('سجل التدقيق جزء مقترح — يُفعَّل فقط إذا دعمه Backend. المعروض هنا مثال توضيحي ولا يعني أن الميزة موجودة حالياً.', 'The audit log is a proposed feature — enabled only if the backend supports it. What is shown is an illustrative example, not an existing feature.')}</Note>
      <DataTable rowKey="at" rows={AUDIT_LOG} caption={tr('سجل التدقيق', 'Audit log')} columns={[
        { key: 'at', label: tr('الوقت', 'Time'), render: (a) => <span className="t-num">{date(a.at, true)}</span> },
        { key: 'admin', label: tr('المدير', 'Admin') },
        { key: 'action', label: tr('الإجراء', 'Action'), render: (a) => <Badge tone={actions[a.action][0]}>{actions[a.action][1]}</Badge> },
        { key: 'target', label: tr('الهدف', 'Target'), render: (a) => <span className="cell-strong">{a.target}</span> },
        { key: 'details', label: tr('التفاصيل', 'Details'), render: (a) => a.details[lang] },
      ]} />
      <span className="row"><DemoTag /><Link to="/admin" className="link-btn">{tr('العودة إلى النظرة العامة', 'Back to overview')}</Link></span>
    </div>
  )
}
