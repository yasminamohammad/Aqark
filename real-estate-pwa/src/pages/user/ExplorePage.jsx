import { useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { EmptyState, Note } from '../../components/ui/Feedback'
import Button from '../../components/ui/Button'
import { Tabs } from '../../components/ui/Data'
import SearchBar from '../../components/property/SearchBar'
import PropertyCard from '../../components/property/PropertyCard'
import PropertyFilters from '../../components/property/PropertyFilters'
import { useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { PROPERTIES } from '../../data/demo'
import { DEFAULT_FILTERS, applyFilters, parseQuery } from '../../services/propertyQuery'

const PAGE_SIZE = 6

export function useExploreState() {
  const { query } = useRouter()
  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS, ...parseQuery(query.q), ...(query.listing ? { listing: query.listing } : {}) }))
  const [sort, setSort] = useState('newest')
  const results = useMemo(() => applyFilters(PROPERTIES, filters, sort), [filters, sort])
  return { filters, setFilters, sort, setSort, results, q: query.q || '' }
}

export function SortBar({ sort, setSort, count, view }) {
  const { tr, num } = useI18n()
  const { navigate, location } = useRouter()
  const qs = location.includes('?') ? location.slice(location.indexOf('?')) : ''
  return (
    <div className="row-between">
      <div className="row">
        <strong className="t-h4 heading"><span className="t-num">{num(count)}</span> {tr('عقاراً', 'properties')}</strong>
        <span className="muted t-small hide-mobile">{tr('ترتيب حسب:', 'Sort by:')}</span>
        <div className="chips">
          {[['newest', tr('الأحدث', 'Newest')], ['priceAsc', tr('السعر الأقل', 'Lowest price')], ['priceDesc', tr('السعر الأعلى', 'Highest price')], ['area', tr('المساحة', 'Area')]].map(([k, l]) => (
            <button key={k} type="button" className={'chip' + (sort === k ? ' active' : '')} aria-pressed={sort === k} onClick={() => setSort(k)}>{l}</button>
          ))}
        </div>
      </div>
      <Tabs label={tr('طريقة العرض', 'View')} value={view} onChange={(v) => navigate((v === 'map' ? '/properties/map' : '/properties') + qs)}
        items={[{ value: 'list', label: <span className="row row-nowrap" style={{ gap: 6 }}><Icon name="list" size={16} />{tr('قائمة', 'List')}</span> }, { value: 'map', label: <span className="row row-nowrap" style={{ gap: 6 }}><Icon name="map" size={16} />{tr('خريطة', 'Map')}</span> }]} />
    </div>
  )
}

export default function ExplorePage() {
  const { tr, t } = useI18n()
  const { filters, setFilters, sort, setSort, results, q } = useExploreState()
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <div className="split-start">
      <div className="stack">
        <Button variant="secondary" icon="filter" className="filters-mobile-toggle" onClick={() => setShowFilters((s) => !s)}>{showFilters ? tr('إخفاء الفلاتر', 'Hide filters') : tr('الفلاتر', 'Filters')}</Button>
        <PropertyFilters value={filters} onChange={(f) => { setFilters(f); setPage(1) }} mobileHidden={!showFilters} />
      </div>
      <div className="stack">
        <SearchBar initial={q} compact />
        <SortBar sort={sort} setSort={setSort} count={results.length} view="list" />
        {visible.length === 0 ? (
          <EmptyState title={tr('لا توجد نتائج مطابقة', 'No matching results')} description={tr('جرّب تعديل الفلاتر أو البحث بكلمات مختلفة.', 'Try adjusting filters or searching with different words.')}
            action={<Button variant="tertiary" onClick={() => setFilters({ ...DEFAULT_FILTERS })}>{tr('مسح الفلاتر', 'Clear filters')}</Button>} />
        ) : (
          <div className="grid grid-3">{visible.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
        )}
        {pages > 1 && (
          <nav className="row" style={{ justifyContent: 'center' }} aria-label={tr('الصفحات', 'Pagination')}>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className={'icon-btn' + (n === current ? '' : '')} style={n === current ? { background: 'var(--navy-800)', color: '#fff', borderColor: 'var(--navy-800)' } : undefined} aria-current={n === current ? 'page' : undefined} onClick={() => setPage(n)}><span className="t-num">{n}</span></button>
            ))}
          </nav>
        )}
        <Note>{t('illustrativePhotos')}. {tr('الأسعار وعدد النتائج بيانات تجريبية.', 'Prices and result counts are demo data.')}</Note>
      </div>
    </div>
  )
}
