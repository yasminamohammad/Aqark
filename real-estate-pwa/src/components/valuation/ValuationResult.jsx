import Icon from '../ui/Icon'
import { DemoTag, DiffBadge } from '../ui/Badge'
import { KV } from '../ui/Data'
import { useI18n } from '../../i18n/I18nProvider'

/* Separates listed price from estimated range; shows calc date and the FX used. */
export default function ValuationResult({ result }) {
  const { tr, num, compact, date, t, lang } = useI18n()
  const unit = result.listing === 'rent' ? ` ${t('perMonth')}` : ''
  return (
    <div className="stack-24">
      <div className="grid grid-2">
        <div className="card card-inverse card-lg stack">
          <div className="row"><span className="t-label" style={{ color: 'var(--gold-500)' }}>{tr('تقدير الذكاء الاصطناعي — النطاق المتوقع', 'AI estimate — expected range')}</span><DemoTag /></div>
          <div className="result-range t-num">{compact(result.low)} – {compact(result.high)}</div>
          <span className="muted">{t('syp')}{unit} · {tr('القيمة الوسطى', 'Midpoint')} <span className="t-num">{compact(result.mid)}</span>{result.usd ? <> ≈ <span className="t-num">${num(Math.round(result.usd.mid))}</span></> : null}</span>
        </div>
        <div className="card stack">
          <span className="muted t-small">{tr('السعر المعروض', 'Listed price')}</span>
          <strong className="t-price-l heading">{result.offered ? `${num(result.offered)} ${t('syp')}` : tr('لم يُدخل سعر معروض', 'No listed price entered')}</strong>
          <div className="row"><DiffBadge position={result.diff?.position} pct={result.diff?.pct} />
            {result.diff && <span className="t-label heading">{tr('بفارق', 'Difference')} <span className="t-num">{compact(Math.abs(result.diff.amount))}</span> {t('syp')}</span>}
          </div>
          <p className="t-caption muted">{tr('صياغة محايدة: لا نصف الفرق بأنه صفقة مضمونة أو سيئة.', 'Neutral wording: a gap is never described as a guaranteed good or bad deal.')}</p>
        </div>
      </div>
      <div className="grid grid-3">
        <div className="card stack">
          <div className="row"><span className="icon-box" style={{ width: 36, height: 36 }}><Icon name="currency" size={18} /></span><h3 className="card-title">{tr('سعر الصرف المستخدم', 'Exchange rate used')}</h3></div>
          {result.fx ? <>
            <KV label={tr('القيمة', 'Value')} value={<span className="t-num">1 {result.fx.base} = {num(result.fx.value)} {t('syp')}</span>} />
            <KV label={tr('المصدر', 'Source')} value={result.fx.source?.[lang]} />
            <KV label={tr('آخر تحديث', 'Updated')} value={<span className="t-num">{date(result.fx.updatedAt, true)}</span>} />
          </> : <p className="t-small muted">{t('fxUnavailable')}</p>}
        </div>
        <div className="card stack">
          <div className="row"><span className="icon-box" style={{ width: 36, height: 36 }}><Icon name="compare" size={18} /></span><h3 className="card-title">{tr('أساس المقارنة', 'Comparison basis')}</h3></div>
          <KV label={tr('تاريخ التقييم', 'Valuation date')} value={<span className="t-num">{date(result.createdAt, true)}</span>} />
          <KV label={tr('العقارات المقارنة', 'Comparables')} value={<span className="t-num">{result.comparablesCount}</span>} />
          <KV label={tr('نسبة ثقة', 'Confidence score')} value={tr('غير متاحة — لا ينتجها النموذج', 'Not available — not produced by the model')} />
        </div>
        <div className="card stack">
          <div className="row"><span className="icon-box" style={{ width: 36, height: 36 }}><Icon name="info" size={18} /></span><h3 className="card-title">{tr('الافتراضات', 'Assumptions')}</h3></div>
          {(result.assumptions || []).map((a, i) => (
            <span key={i} className="row row-nowrap t-small" style={{ gap: 8, alignItems: 'flex-start' }}>
              <Icon name={a.warn ? 'alert' : 'check'} size={16} className={a.warn ? 'danger' : 'muted'} />{a[lang]}
            </span>
          ))}
          {!result.assumptions?.length && <span className="t-small muted">{tr('لا توجد افتراضات إضافية.', 'No extra assumptions.')}</span>}
        </div>
      </div>
    </div>
  )
}
