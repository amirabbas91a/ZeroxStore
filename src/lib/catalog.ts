import { ITEMS } from '../data/items';
import type { Category, HomebrewItem, UpdateStatus } from './types';

export type SortKey = 'featured' | 'updated' | 'title' | 'size';

export interface CatalogQuery {
  q: string;
  /** 'all' or a category name. */
  cat: string;
  /** 'all' or a firmware version such as '11.60'. */
  fw: string;
  /** 'all' or an update status. */
  status: string;
  sort: SortKey;
}

export const CATEGORIES: Category[] = ['Games', 'Apps', 'Tools', 'Media', 'Emulators'];

export const DEFAULT_QUERY: CatalogQuery = {
  q: '',
  cat: 'all',
  fw: 'all',
  status: 'all',
  sort: 'featured',
};

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'featured', label: 'Featured first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'size', label: 'Smallest first' },
];

export const STATUS_META: Record<UpdateStatus, { label: string; tone: 'good' | 'accent' | 'warn' | 'muted' }> = {
  current: { label: 'Stable', tone: 'good' },
  update: { label: 'Fresh update', tone: 'accent' },
  beta: { label: 'Beta', tone: 'warn' },
  early: { label: 'Early access', tone: 'muted' },
};

export const STATUS_OPTIONS: Array<{ value: UpdateStatus; label: string }> = (
  Object.keys(STATUS_META) as UpdateStatus[]
).map((value) => ({ value, label: STATUS_META[value].label }));

export function fwValue(version: string): number {
  const parsed = Number.parseFloat(version);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Every firmware version any developer names in their release notes. */
export function firmwareVersions(): string[] {
  const seen = new Set<string>();
  for (const item of ITEMS) {
    seen.add(item.firmware.min);
    seen.add(item.firmware.max);
    for (const version of item.firmware.tested) seen.add(version);
  }
  return Array.from(seen).sort((a, b) => fwValue(a) - fwValue(b));
}

export function supportsFirmware(item: HomebrewItem, version: string): boolean {
  const target = fwValue(version);
  return target >= fwValue(item.firmware.min) - 0.001 && target <= fwValue(item.firmware.max) + 0.001;
}

function searchText(item: HomebrewItem): string {
  return [item.title, item.developer, item.category, item.blurb, item.description, item.tags.join(' ')]
    .join(' ')
    .toLowerCase();
}

function sortItems(items: HomebrewItem[], sort: SortKey): HomebrewItem[] {
  const copy = [...items];
  switch (sort) {
    case 'updated':
      return copy.sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'size':
      return copy.sort((a, b) => a.sizeBytes - b.sizeBytes || a.title.localeCompare(b.title));
    default:
      return copy.sort((a, b) => {
        const aFeatured = a.featured ? 0 : 1;
        const bFeatured = b.featured ? 0 : 1;
        if (aFeatured !== bFeatured) return aFeatured - bFeatured;
        return b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title);
      });
  }
}

export function filterItems(query: CatalogQuery): HomebrewItem[] {
  const terms = query.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matched = ITEMS.filter((item) => {
    if (query.cat !== 'all' && item.category !== query.cat) return false;
    if (query.status !== 'all' && item.status !== query.status) return false;
    if (query.fw !== 'all' && !supportsFirmware(item, query.fw)) return false;
    if (terms.length > 0) {
      const haystack = searchText(item);
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    return true;
  });
  return sortItems(matched, query.sort);
}

export function getItem(id: string): HomebrewItem | undefined {
  return ITEMS.find((item) => item.id === id);
}

export function featuredItems(): HomebrewItem[] {
  return ITEMS.filter((item) => item.featured);
}

export function recentItems(count = 6): HomebrewItem[] {
  return sortItems(ITEMS, 'updated').slice(0, count);
}

export function relatedItems(item: HomebrewItem, count = 4): HomebrewItem[] {
  const sameCategory = sortItems(
    ITEMS.filter((other) => other.id !== item.id && other.category === item.category),
    'updated',
  );
  const rest = sortItems(
    ITEMS.filter((other) => other.id !== item.id && other.category !== item.category),
    'updated',
  );
  return [...sameCategory, ...rest].slice(0, count);
}

export function isDefaultQuery(query: CatalogQuery): boolean {
  return (
    query.q.trim() === '' &&
    query.cat === 'all' &&
    query.fw === 'all' &&
    query.status === 'all' &&
    query.sort === 'featured'
  );
}
