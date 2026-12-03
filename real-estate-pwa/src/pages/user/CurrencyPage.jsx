import { DemoTag } from '../../components/ui/Badge'
import { DataTable, PageHeader } from '../../components/ui/Data'
import { Note, LoadingState } from '../../components/ui/Feedback'
import { LineChart } from '../../components/ui/Charts'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx } from '../../context/AppDataContext'
import { FX_HISTORY, FX_TREND } from '../../data/demo'

export default function CurrencyPage() {
  const { tr, num, date, lang, t } = useI18n()
  const { rate, loading } = useFx()
  return (
    <div className="stack-24">
      <PageHeader title={tr('أسعار الصرف المستخدمة في التقييم', 'Exchange rates used in valuations')} subtitle={tr('للقراءة فقط — تُستخدم أقرب قيمة متاحة لربط التقييمات والحسابات المالية.', 'Read-only — the nearest available value is used to link valuations and financial calculations.')} />
      <div className="grid grid-2">
        {loading ? <LoadingState /> : rate ? (
          <div className="card card-inverse card-lg stack">
            <div className="row"><span className="t-label" style={{ color: 'var(--gold-500)' }}>{tr('القيمة الحالية', 'Current value')}</span><DemoTag /></div>
            <strong className="t-display t-num">1 {rate.base} = {num(rate.value)} {t('syp')}</strong>
            <span className="muted">{tr('المصدر', 'Source')}: {rate.source[lang]} · {tr('آخر تحديث', 'Last updated')} <span className="t-num">{date(rate.updatedAt, true)}</span></span>
          </div>
        ) : (
          <div className="card stack"><strong className="card-title">{t('fxUnavailable')}</strong><p className="muted">{tr('لا نختلق رقماً عند غياب البيانات.', 'We never invent a number when data is missing.')}</p></div>
        )}
        <div className="card stack-8">
          <h2 className="card-title">{tr('كيف نستخدم سعر الصرف؟', 'How the rate is used')}</h2>
          <p className="t-small">{tr('كل تقييم يحفظ قيمة سعر الصرف ومصدره ووقت تحديثه لحظة الحساب، فيبقى سجل التقييمات قابلاً للتفسير حتى لو تغيّر السعر لاحقاً.', 'Each valuation stores the rate value, source and update time at calculation, so history stays explainable even if the rate changes.')}</p>
          <p className="t-small muted">{tr('عند غياب سعر محدّث نعرض «غير متاح حالياً» وتُعرض القيم بالليرة فقط.', 'If no up-to-date rate exists we show "unavailable" and values stay in SYP.')}</p>
        </div>
      </div>
      <div className="grid grid-2">
        <LineChart title={tr('تغيّر سعر الصرف — آخر 8 أسابيع', 'Rate change — last 8 weeks')} values={FX_TREND} color="gold" labels={['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', lang === 'ar' ? 'الآن' : 'Now']} note={tr('ألف ل.س لكل دولار — بيانات تجريبية', 'Thousand SYP per USD — demo data')} />
        <DataTable rowKey="at" caption={tr('سجل أسعار الصرف', 'Rate history')} rows={FX_HISTORY} columns={[
          { key: 'at', label: tr('التاريخ', 'Date'), render: (r) => <span className="t-num">{date(r.at, true)}</span> },
          { key: 'base', label: tr('العملة', 'Currency') },
          { key: 'value', label: tr('القيمة', 'Value'), render: (r) => <span className="t-num cell-strong">{num(r.value)}</span> },
          { key: 'source', label: tr('المصدر', 'Source'), render: () => tr('مثال توضيحي', 'Demo source') },
        ]} />
      </div>
      <Note>{tr('لا يستطيع المستخدم تعديل أسعار الصرف. إدارة السجلات والمصادر من لوحة مدير النظام فقط.', 'Users cannot edit exchange rates. Records and sources are managed from the admin panel only.')}</Note>
    </div>
  )
}
