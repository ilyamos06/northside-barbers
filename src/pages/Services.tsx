import { useDeferredValue, useMemo, useState } from 'react'
import { useApp } from '../store/AppContext'
import type { Category } from '../types'
import { categoryNames } from '../utils/format'
import ServiceCard from '../components/ServiceCard'

type Filter = Category | 'all'
type Sort = 'default' | 'price-asc' | 'price-desc' | 'duration'

const filters: Filter[] = ['all', 'hair', 'beard', 'combo', 'other']

export default function Services() {
  const { state } = useApp()
  const [category, setCategory] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<Sort>('default')

  // list is filtered with a small delay while typing
  const deferredSearch = useDeferredValue(search)

  const list = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase()
    const result = state.services.filter(
      (s) =>
        (category === 'all' || s.category === category) &&
        (s.name.toLowerCase().includes(query) || s.description.toLowerCase().includes(query)),
    )

    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price)
    if (sort === 'duration') result.sort((a, b) => a.duration - b.duration)
    return result
  }, [state.services, category, deferredSearch, sort])

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-6">Services</h1>

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setCategory(f)}
              className={`rounded-full px-4 py-1.5 text-sm ${
                category === f ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-100'
              }`}
            >
              {f === 'all' ? 'All' : categoryNames[f]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            className="input md:w-56"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            maxLength={50}
            aria-label="Search services"
          />
          <select
            className="input w-auto"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort services"
          >
            <option value="default">Sort</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="duration">Duration</option>
          </select>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="py-10 text-center text-stone-500">No services found.</p>
      ) : (
        <div className="grid gap-x-10 md:grid-cols-2">
          <h2 className="sr-only">Price list</h2>
          {list.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </div>
  )
}
