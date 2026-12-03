import { useState } from 'react'
import Button from '../../components/ui/Button'
import { Note, EmptyState } from '../../components/ui/Feedback'
import { Tabs } from '../../components/ui/Data'
import MapView from '../../components/property/MapView'
import PropertyFilters from '../../components/property/PropertyFilters'
import { PropertyListItem } from '../../components/property/PropertyCard'
import { useI18n } from '../../i18n/I18nProvider'
import { useExploreState, SortBar } from './ExplorePage'

export default function MapPage() {
  const { tr } = useI18n()
  const { filters, setFilters, sort, setSort, results } = useExploreState()
  const [selected, setSelected] = useState(results[0]?.id)
  const [showFilters, setShowFilters] = useState(false)
  const [mobileTab, setMobileTab] = useState('map')
  return (
    <div className="stack">
      <SortBar sort={sort} setSort={setSort} count={results.length} view="map" />
      <div className="row">
        <Button variant="secondary" size="sm" icon="filter" onClick={() => setShowFilters((s) => !s)}>{showFilters ? tr('إخفاء الفلاتر', 'Hide filters') : tr('كل الفلاتر', 'All filters')}</Button>
        <span className="show-mobile"><Tabs label={tr('عرض', 'View')} value={mobileTab} onChange={setMobileTab} items={[{ value: 'map', label: tr('خريطة', 'Map') }, { value: 'list', label: tr('قائمة', 'List') }]} /></span>
      </div>
      {showFilters && <PropertyFilters value={filters} onChange={setFilters} />}
      {results.length === 0 ? <EmptyState title={tr('لا توجد نتائج', 'No results')} description={tr('عدّل الفلاتر لعرض عقارات على الخريطة.', 'Adjust filters to show properties on the map.')} /> : (
        <div className="split-map">
          <div className={'stack ' + (mobileTab === 'map' ? 'hide-mobile' : '')} style={{ gap: 12 }}>
            {results.map((p, i) => <PropertyListItem key={p.id} property={p} index={i} selected={p.id === selected} onSelect={setSelected} />)}
            <Note>{tr('اختيار بطاقة يُبرز العلامة المقابلة على الخريطة، واختيار علامة يعرض ملخص العقار. انقر مرتين لفتح التفاصيل.', 'Selecting a card highlights its pin; selecting a pin shows a summary. Double-click to open details.')}</Note>
          </div>
          <div className={mobileTab === 'list' ? 'hide-mobile' : ''}>
            <MapView properties={results} selectedId={selected} onSelect={setSelected} />
          </div>
        </div>
      )}
    </div>
  )
}
