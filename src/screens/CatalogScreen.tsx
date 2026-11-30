import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORIES,
  DEFAULT_QUERY,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  filterItems,
  firmwareVersions,
  isDefaultQuery,
  type CatalogQuery,
  type SortKey,
} from '../lib/catalog';
import { catalogPath, useRouter } from '../lib/router';
import { ITEMS } from '../data/items';
import { Button } from '../components/Button';
import { FilterChip } from '../components/Chip';
import { DemoNotice, EmptyState } from '../components/EmptyState';
import { CatalogCard } from '../components/CatalogCard';
import { SearchField } from '../components/SearchField';
import { SkeletonGrid } from '../components/SkeletonCard';
import { IconAlert, IconGrid, IconSearch } from '../components/icons';

function useCatalogLoading(): boolean {
  // One simulated load per mounted catalog, so the skeleton is seen once and
  // never flashes on every keystroke.
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, []);
  return loading;
}

function updateQuery(next: Partial<CatalogQuery>, current: CatalogQuery, go: (path: string) => void) {
  go(catalogPath({ ...current, ...next }));
}

export function CatalogScreen({ query }: { query: CatalogQuery }) {
  const { go } = useRouter();
  const loading = useCatalogLoading();
  const results = useMemo(() => filterItems(query), [query]);
  const versions = useMemo(() => firmwareVersions(), []);

  const categoryCounts = useMemo(() => {
    const base: Record<string, number> = { all: ITEMS.length };
    for (const category of CATEGORIES) base[category] = 0;
    for (const item of ITEMS) base[item.category] += 1;
    return base;
  }, []);

  const activeFilters =
    (query.cat !== 'all' ? 1 : 0) +
    (query.fw !== 'all' ? 1 : 0) +
    (query.status !== 'all' ? 1 : 0) +
    (query.q.trim() ? 1 : 0);

  const resetAll = () => go(catalogPath(DEFAULT_QUERY));

  return (
    <div className="catalog">
      <header className="screen-head">
        <div>
          <span className="eyebrow">
            <IconGrid size={13} /> Catalog
          </span>
          <h1 data-screen-heading tabIndex={-1}>
            Every title you can install
          </h1>
          <p>
            Legal, developer-published homebrew for PS5. Filter by kind, check firmware compatibility, then open a
            title for its release notes.
          </p>
        </div>
      </header>

      <div className="catalog-toolbar glass">
        <div className="toolbar-row">
          <SearchField value={query.q} onChange={(value) => updateQuery({ q: value }, query, go)} />
          <label className="select-wrap">
            <span className="visually-hidden">Sort titles</span>
            <select
              className="select"
              value={query.sort}
              onChange={(event) => updateQuery({ sort: event.target.value as SortKey }, query, go)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="toolbar-filters">
          <div className="filter-group" role="group" aria-label="Category">
            <span className="filter-label">Category</span>
            <div className="filter-chips">
              <FilterChip
                active={query.cat === 'all'}
                onClick={() => updateQuery({ cat: 'all' }, query, go)}
                count={categoryCounts.all}
              >
                All
              </FilterChip>
              {CATEGORIES.map((category) => (
                <FilterChip
                  key={category}
                  active={query.cat === category}
                  onClick={() => updateQuery({ cat: category }, query, go)}
                  count={categoryCounts[category] ?? 0}
                >
                  {category}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="filter-group" role="group" aria-label="Firmware compatibility">
            <span className="filter-label">Firmware</span>
            <div className="filter-chips">
              <FilterChip active={query.fw === 'all'} onClick={() => updateQuery({ fw: 'all' }, query, go)}>
                Any
              </FilterChip>
              {versions.map((version) => (
                <FilterChip
                  key={version}
                  active={query.fw === version}
                  onClick={() => updateQuery({ fw: version }, query, go)}
                >
                  {version}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="filter-group" role="group" aria-label="Release status">
            <span className="filter-label">Release</span>
            <div className="filter-chips">
              <FilterChip active={query.status === 'all'} onClick={() => updateQuery({ status: 'all' }, query, go)}>
                Any
              </FilterChip>
              {STATUS_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value}
                  active={query.status === option.value}
                  onClick={() => updateQuery({ status: option.value }, query, go)}
                >
                  {option.label}
                </FilterChip>
              ))}
            </div>
          </div>
        </div>

        <div className="toolbar-summary">
          <span className="result-count num" aria-live="polite">
            {loading ? 'Loading titles…' : `${results.length} ${results.length === 1 ? 'title' : 'titles'}`}
            {activeFilters > 0 ? ` · ${activeFilters} filter${activeFilters === 1 ? '' : 's'} active` : ''}
          </span>
          {activeFilters > 0 ? (
            <Button variant="ghost" size="sm" onClick={resetAll}>
              Clear all
            </Button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : results.length > 0 ? (
        <>
          <ul className="card-grid" aria-label="Catalog results">
            {results.map((item) => (
              <li key={item.id}>
                <CatalogCard item={item} />
              </li>
            ))}
          </ul>
          <DemoNotice />
        </>
      ) : isDefaultQuery(query) ? (
        <EmptyState
          icon={<IconGrid size={22} />}
          title="The catalog is empty"
          description="No homebrew entries are available right now. Try reloading the page."
        />
      ) : (
        <EmptyState
          icon={<IconSearch size={22} />}
          title="No titles match those filters"
          description={
            query.q.trim()
              ? `Nothing matches “${query.q.trim()}” with these filters. Try a broader search, or clear the filters to see everything.`
              : 'No titles match the selected category, firmware and release filters. Clearing them shows the full catalog again.'
          }
          action={
            <Button variant="primary" onClick={resetAll}>
              Clear filters
            </Button>
          }
        />
      )}

      {!loading && results.length > 0 && activeFilters > 0 ? (
        <p className="catalog-footnote">
          <IconAlert size={13} /> Compatibility is quoted from each developer's own release notes. Firmware support
          changes with every build, so always check the item page before you install.
        </p>
      ) : null}
    </div>
  );
}
