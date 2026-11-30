import { useEffect, useMemo, useState } from 'react';
import type { HomebrewItem } from '../lib/types';
import { CATEGORIES, featuredItems, getItem, recentItems, STATUS_META } from '../lib/catalog';
import { formatBytes, formatDate, formatFirmware } from '../lib/format';
import { itemPath, useRouter } from '../lib/router';
import { useApp, queueStats, QUEUE_STATE_LABEL } from '../lib/store';
import { ITEMS } from '../data/items';
import { ItemArtwork, ItemMonogram } from '../components/artwork';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { CatalogCard } from '../components/CatalogCard';
import { IconArrowRight, IconCheck, IconDownload, IconPlay, IconSparkle, IconStar } from '../components/icons';

function useReducedMotion(): boolean {
  const { state } = useApp();
  return state.settings.motion === 'reduced';
}

function Hero({ items }: { items: HomebrewItem[] }) {
  const { go } = useRouter();
  const { state, dispatch, notify } = useApp();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (reduced || paused || manual || items.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [reduced, paused, manual, items.length]);

  if (items.length === 0) return null;
  const item = items[index % items.length];
  const status = STATUS_META[item.status];
  const inLibrary = state.library.includes(item.id);
  const inQueue = state.queue.some((job) => job.itemId === item.id);

  return (
    <section
      className="hero glass"
      aria-label="Featured homebrew"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-art">
        <ItemArtwork item={item} variant="hero" />
        <div className="hero-scrim" aria-hidden="true" />
      </div>

      <div className="hero-content">
        <span className="eyebrow">
          <IconSparkle size={13} /> Featured this week
        </span>

        <h1 className="hero-title">{item.title}</h1>
        <p className="hero-dev">
          {item.developer} · {item.category} · {item.license}
        </p>
        <p className="hero-blurb">{item.blurb}</p>

        <div className="hero-facts">
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
          <Chip tone="neutral">{formatFirmware(item.firmware.min, item.firmware.max)}</Chip>
          <Chip tone="neutral">{formatBytes(item.sizeBytes)}</Chip>
          <Chip tone="neutral">v{item.version}</Chip>
        </div>

        <div className="hero-actions">
          <Button variant="primary" size="lg" onClick={() => go(itemPath(item.id))} icon={<IconArrowRight size={17} />}>
            View details
          </Button>
          <Button
            size="lg"
            onClick={() => {
              if (inQueue) {
                notify(`${item.title} is already in the demo queue.`);
                go('/queue');
                return;
              }
              dispatch({ type: 'queue/add', id: item.id });
              notify(`${item.title} added to the demo queue. No file is transferred.`);
              go('/queue');
            }}
            icon={<IconDownload size={17} />}
          >
            {inQueue ? 'In queue' : 'Add to demo queue'}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              dispatch({ type: 'library/toggle', id: item.id });
              notify(inLibrary ? `Removed ${item.title} from your library.` : `${item.title} added to your library.`);
            }}
            icon={inLibrary ? <IconCheck size={17} /> : <IconStar size={17} />}
          >
            {inLibrary ? 'In library' : 'Save'}
          </Button>
        </div>

        {items.length > 1 ? (
          <div className="hero-dots" role="tablist" aria-label="Choose a featured title">
            {items.map((candidate, dotIndex) => (
              <button
                key={candidate.id}
                type="button"
                role="tab"
                aria-selected={dotIndex === index % items.length}
                aria-label={candidate.title}
                className={`hero-dot${dotIndex === index % items.length ? ' is-active' : ''}`}
                onClick={() => {
                  setIndex(dotIndex);
                  setManual(true);
                }}
                data-nav
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function RecentStrip({ items }: { items: HomebrewItem[] }) {
  const { go } = useRouter();

  return (
    <section className="section" aria-labelledby="recent-heading">
      <div className="section-head">
        <h2 id="recent-heading">Recently updated</h2>
        <a href="#/catalog?sort=updated" className="section-more" data-nav>
          All releases <IconArrowRight size={14} />
        </a>
      </div>

      <ul className="recent-list">
        {items.map((item) => (
          <li key={item.id} className="recent-item">
            <button type="button" className="recent-button glass glass-hover" onClick={() => go(itemPath(item.id))} data-nav>
              <ItemMonogram item={item} />
              <span className="recent-text">
                <span className="recent-title">{item.title}</span>
                <span className="recent-sub num">
                  v{item.version} · {formatDate(item.updated)}
                </span>
              </span>
              <IconArrowRight size={15} className="recent-arrow" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CategoryRow() {
  const { go } = useRouter();
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const category of CATEGORIES) map.set(category, 0);
    for (const item of ITEMS) map.set(item.category, (map.get(item.category) ?? 0) + 1);
    return map;
  }, []);

  return (
    <section className="section" aria-labelledby="categories-heading">
      <div className="section-head">
        <h2 id="categories-heading">Browse by kind</h2>
      </div>
      <div className="category-row">
        {CATEGORIES.map((category) => {
          const count = counts.get(category) ?? 0;
          return (
            <button
              key={category}
              type="button"
              className="category-tile glass glass-hover"
              onClick={() => go(`/catalog?cat=${encodeURIComponent(category)}`)}
              data-nav
            >
              <span className="category-name">{category}</span>
              <span className="category-sub num">
                {count} {count === 1 ? 'title' : 'titles'}
              </span>
              <span className="category-arrow" aria-hidden="true">
                <IconArrowRight size={15} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function QueuePreview() {
  const { state } = useApp();
  const { go } = useRouter();
  const stats = queueStats(state);
  const jobs = state.queue.filter((job) => job.state !== 'complete').slice(0, 3);
  const total = state.queue.reduce((sum, job) => sum + job.total, 0);
  const done = total > 0 ? stats.savedBytes / total : 0;

  return (
    <section className="section" aria-labelledby="queue-preview-heading">
      <div className="section-head">
        <h2 id="queue-preview-heading">Demo queue</h2>
        <a href="#/queue" className="section-more" data-nav>
          Open queue <IconArrowRight size={14} />
        </a>
      </div>

      {state.queue.length > 0 ? (
        <div className="preview-panel glass">
          <div className="preview-stats">
            <div className="preview-stat">
              <span className="preview-stat-value num">{stats.active}</span>
              <span className="preview-stat-label">Transferring</span>
            </div>
            <div className="preview-stat">
              <span className="preview-stat-value num">{stats.queued}</span>
              <span className="preview-stat-label">Waiting</span>
            </div>
            <div className="preview-stat">
              <span className="preview-stat-value num">{stats.paused}</span>
              <span className="preview-stat-label">Paused</span>
            </div>
            <div className="preview-stat">
              <span className="preview-stat-value num">{stats.complete}</span>
              <span className="preview-stat-label">Demo done</span>
            </div>
          </div>

          <div className="preview-progress">
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Overall demo progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(done * 100)}
            >
              <div className="progress-fill" style={{ width: `${Math.max(done * 100, 0.6)}%` }}>
                <span className="progress-tip" aria-hidden="true" />
              </div>
            </div>
            <span className="preview-progress-label num">{Math.round(done * 100)}% simulated</span>
          </div>

          {jobs.length > 0 ? (
            <ul className="preview-jobs">
              {jobs.map((job) => {
                const item = ITEMS.find((entry) => entry.id === job.itemId);
                if (!item) return null;
                return (
                  <li key={job.id} className="preview-job">
                    <span className="preview-job-title">{item.title}</span>
                    <span className="preview-job-state">{QUEUE_STATE_LABEL[job.state]}</span>
                    <span className="preview-job-bar">
                      <span
                        className="preview-job-fill"
                        style={{ width: `${job.total > 0 ? (job.received / job.total) * 100 : 0}%` }}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="preview-note">Every job has finished its demonstration run.</p>
          )}

          <p className="preview-note">
            Simulations only. Nothing leaves this page and no installer is written.
          </p>
        </div>
      ) : (
        <EmptyState
          compact
          icon={<IconPlay size={20} />}
          title="Nothing in the queue"
          description="Add a title from the catalog to watch the demo transfer run."
          action={
            <Button variant="primary" onClick={() => go('/catalog')}>
              Browse the catalog
            </Button>
          }
        />
      )}
    </section>
  );
}

export function HomeScreen({ featured, recent }: { featured: HomebrewItem[]; recent: HomebrewItem[] }) {
  const { go } = useRouter();
  const { state } = useApp();
  const libraryItems = state.library
    .map((id) => getItem(id))
    .filter((item): item is HomebrewItem => Boolean(item));

  return (
    <>
      <Hero items={featured} />

      {libraryItems.length > 0 ? (
        <section className="section" aria-labelledby="library-rail-heading">
          <div className="section-head">
            <h2 id="library-rail-heading">Continue in library</h2>
            <a href="#/library" className="section-more" data-nav>
              Open library <IconArrowRight size={14} />
            </a>
          </div>
          <ul className="rail">
            {libraryItems.slice(0, 3).map((item) => (
              <li key={item.id}>
                <CatalogCard item={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RecentStrip items={recent} />
      <CategoryRow />

      <section className="section" aria-labelledby="picks-heading">
        <div className="section-head">
          <h2 id="picks-heading">Editors' shelf</h2>
          <a href="#/catalog" className="section-more" data-nav>
            All {featured.length > 0 ? 'titles' : 'homebrew'} <IconArrowRight size={14} />
          </a>
        </div>
        <ul className="rail">
          {featured.map((item) => (
            <li key={item.id}>
              <CatalogCard item={item} />
            </li>
          ))}
        </ul>
        <p className="section-note">
          Every entry is an original, fictional sample written in the shape of a real homebrew listing — so no
          version number or compatibility claim is attributed to anyone's actual software.{' '}
          <button type="button" className="inline-link" onClick={() => go('/settings')} data-nav>
            About this catalog
          </button>
        </p>
      </section>

      <QueuePreview />
    </>
  );
}

export function homeData() {
  return { featured: featuredItems(), recent: recentItems(5) };
}
