import { getItem, relatedItems, STATUS_META } from '../lib/catalog';
import { formatBytes, formatDate, formatFirmware } from '../lib/format';
import { catalogPath, useRouter } from '../lib/router';
import { DEFAULT_QUERY } from '../lib/catalog';
import { useApp, queueJobFor, QUEUE_STATE_LABEL } from '../lib/store';
import { ItemArtwork } from '../components/artwork';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { CatalogCard } from '../components/CatalogCard';
import { DemoNotice, EmptyState } from '../components/EmptyState';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconDownload,
  IconStar,
} from '../components/icons';

export function DetailScreen({ id }: { id: string }) {
  const item = getItem(id);
  const { go } = useRouter();
  const { state, dispatch, notify } = useApp();

  if (!item) {
    return (
      <EmptyState
        icon={<IconArrowLeft size={22} />}
        title="That title isn't in the catalog"
        description="The link may point at an entry that has been removed. The catalog shows every title that is currently listed."
        action={
          <Button variant="primary" onClick={() => go('/catalog')}>
            Back to the catalog
          </Button>
        }
      />
    );
  }

  const status = STATUS_META[item.status];
  const inLibrary = state.library.includes(item.id);
  const job = queueJobFor(state, item.id);
  const related = relatedItems(item, 3);
  const latest = item.changelog[0];

  return (
    <div className="detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button type="button" className="crumb-back" onClick={() => go(catalogPath(DEFAULT_QUERY))} data-nav>
          <IconArrowLeft size={15} /> Catalog
        </button>
        <span aria-hidden="true" className="crumb-sep">
          /
        </span>
        <span className="crumb-current">{item.category}</span>
      </nav>

      <section className="detail-hero glass">
        <div className="detail-art">
          <ItemArtwork item={item} variant="hero" />
        </div>

        <div className="detail-head">
          <span className="eyebrow">
            {item.category} · {item.license}
          </span>
          <h1 data-screen-heading tabIndex={-1}>
            {item.title}
          </h1>
          <p className="detail-dev">
            by {item.developer} · version {item.version}
          </p>
          <p className="detail-blurb">{item.blurb}</p>

          <div className="detail-badges">
            <Chip tone={status.tone} dot>
              {status.label}
            </Chip>
            <Chip tone="neutral">{formatFirmware(item.firmware.min, item.firmware.max)}</Chip>
            <Chip tone="neutral">{formatBytes(item.sizeBytes)}</Chip>
            <Chip tone="neutral">{item.sandbox === 'full' ? 'Full access' : 'Sandboxed'}</Chip>
          </div>

          <div className="detail-actions">
            <Button
              variant="primary"
              size="lg"
              icon={job?.state === 'complete' ? <IconCheck size={17} /> : <IconDownload size={17} />}
              onClick={() => {
                if (job) {
                  notify(`${item.title} is already in the demo queue.`);
                  go('/queue');
                  return;
                }
                dispatch({ type: 'queue/add', id: item.id });
                notify(`Demo transfer for ${item.title} started in the queue. No file is transferred.`);
                go('/queue');
              }}
            >
              {job ? `In queue · ${QUEUE_STATE_LABEL[job.state]}` : 'Add to demo queue'}
            </Button>
            <Button
              size="lg"
              icon={inLibrary ? <IconCheck size={17} /> : <IconStar size={17} />}
              onClick={() => {
                dispatch({ type: 'library/toggle', id: item.id });
                notify(inLibrary ? `Removed ${item.title} from your library.` : `${item.title} saved to your library.`);
              }}
            >
              {inLibrary ? 'In your library' : 'Save to library'}
            </Button>
          </div>

          <p className="detail-demo-note">
            Downloads here are a demonstration only. ZeroxStore has no download backend, so nothing is fetched and
            no installer is produced.
          </p>
        </div>
      </section>

      <div className="detail-columns">
        <section className="detail-main glass" aria-labelledby="about-heading">
          <h2 id="about-heading">About this build</h2>
          <p className="detail-body">{item.description}</p>

          <h3 className="detail-h3">What's in it</h3>
          <ul className="feature-list">
            {item.features.map((feature) => (
              <li key={feature}>
                <IconCheck size={15} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <hr className="rule" />

          <h2 id="changelog-heading">Release notes</h2>
          <ol className="changelog">
            {item.changelog.map((entry) => (
              <li key={entry.version} className="changelog-entry">
                <div className="changelog-head">
                  <span className="changelog-version num">v{entry.version}</span>
                  <span className="changelog-date num">{formatDate(entry.date)}</span>
                  {entry.version === latest.version ? <Chip tone="accent">Latest</Chip> : null}
                </div>
                <ul className="changelog-notes">
                  {entry.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <aside className="detail-side" aria-label="Details">
          <section className="glass side-panel">
            <h2 className="side-title">Specification</h2>
            <dl className="spec-list">
              <div>
                <dt>Version</dt>
                <dd className="num">{item.version}</dd>
              </div>
              <div>
                <dt>File size</dt>
                <dd className="num">{formatBytes(item.sizeBytes)}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{item.category}</dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{item.license}</dd>
              </div>
              <div>
                <dt>Last release</dt>
                <dd className="num">{formatDate(item.updated)}</dd>
              </div>
              <div>
                <dt>Developer</dt>
                <dd>{item.developer}</dd>
              </div>
            </dl>
          </section>

          <section className="glass side-panel" aria-labelledby="compat-heading">
            <h2 className="side-title" id="compat-heading">
              Compatibility
            </h2>
            <p className="side-lead">
              Documented for firmware <strong>{item.firmware.min}</strong> through{' '}
              <strong>{item.firmware.max}</strong>.
            </p>
            <ul className="fw-list">
              {item.firmware.tested.map((version) => (
                <li key={version} className="fw-item">
                  <IconCheck size={13} />
                  <span className="num">{version}</span>
                  <span className="fw-label">tested</span>
                </li>
              ))}
            </ul>
            <p className="side-note">
              Compatibility is quoted from the sample entry. Real firmware support changes with every build: check
              the developer's own notes before installing anything.
            </p>
          </section>

          <section className="glass side-panel">
            <h2 className="side-title">Tags</h2>
            <div className="tag-row">
              {item.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="tag"
                  onClick={() => go(catalogPath({ ...DEFAULT_QUERY, q: tag }))}
                  data-nav
                >
                  {tag}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="section" aria-labelledby="related-heading">
          <div className="section-head">
            <h2 id="related-heading">More like this</h2>
            <button type="button" className="section-more" onClick={() => go(catalogPath(DEFAULT_QUERY))} data-nav>
              Browse all <IconArrowRight size={14} />
            </button>
          </div>
          <ul className="rail">
            {related.map((entry) => (
              <li key={entry.id}>
                <CatalogCard item={entry} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <DemoNotice />

      <nav className="detail-foot" aria-label="Detail navigation">
        <Button variant="ghost" icon={<IconArrowLeft size={15} />} onClick={() => go(catalogPath(DEFAULT_QUERY))}>
          Back to the catalog
        </Button>
        <Button variant="ghost" onClick={() => go('/library')}>
          Your library
        </Button>
      </nav>

      <span className="visually-hidden" aria-live="polite">
        {inLibrary ? `${item.title} is in your library.` : ''}
      </span>
    </div>
  );
}
