import { getItem, recentItems } from '../lib/catalog';
import { formatBytes } from '../lib/format';
import { itemPath, useRouter } from '../lib/router';
import { useApp, queueJobFor } from '../lib/store';
import { ItemMonogram } from '../components/artwork';
import { Button, IconButton } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState, DemoNotice } from '../components/EmptyState';
import { CatalogCard } from '../components/CatalogCard';
import { IconDownload, IconLibrary, IconStar, IconTrash } from '../components/icons';

export function LibraryScreen() {
  const { state, dispatch, notify } = useApp();
  const { go } = useRouter();

  const items = state.library
    .map((id) => getItem(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const totalBytes = items.reduce((sum, item) => sum + item.sizeBytes, 0);

  return (
    <div className="library">
      <header className="screen-head">
        <div>
          <span className="eyebrow">
            <IconLibrary size={13} /> Library
          </span>
          <h1 data-screen-heading tabIndex={-1}>
            Saved to your library
          </h1>
          <p>
            Titles you want to come back to. Saved in this browser only, so it stays on this device and is never
            uploaded anywhere.
          </p>
        </div>
        {items.length > 0 ? (
          <div className="head-stats">
            <div className="head-stat">
              <span className="head-stat-value num">{items.length}</span>
              <span className="head-stat-label">titles</span>
            </div>
            <div className="head-stat">
              <span className="head-stat-value num">{formatBytes(totalBytes)}</span>
              <span className="head-stat-label">total</span>
            </div>
          </div>
        ) : null}
      </header>

      {items.length === 0 ? (
        <>
          <EmptyState
            icon={<IconStar size={22} />}
            title="Your library is empty"
            description="Save a title from the catalog and it will be waiting here. Saves persist in this browser between visits."
            action={
              <Button variant="primary" onClick={() => go('/catalog')}>
                Browse the catalog
              </Button>
            }
          />
          <section className="section" aria-labelledby="library-suggest-heading">
            <div className="section-head">
              <h2 id="library-suggest-heading">A place to start</h2>
            </div>
            <ul className="rail">
              {recentItems(3).map((item) => (
                <li key={item.id}>
                  <CatalogCard item={item} />
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <>
          <ul className="saved-list" aria-label="Saved titles">
            {items.map((item) => {
              const job = queueJobFor(state, item.id);
              return (
                <li key={item.id} className="saved-row glass">
                  <ItemMonogram item={item} />
                  <div className="saved-text">
                    <a
                      href={`#${itemPath(item.id)}`}
                      className="saved-title"
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        go(itemPath(item.id));
                      }}
                    >
                      {item.title}
                    </a>
                    <span className="saved-sub num">
                      {item.category} · v{item.version} · {formatBytes(item.sizeBytes)}
                    </span>
                  </div>
                  {job ? <Chip tone={job.state === 'complete' ? 'good' : 'accent'}>In demo queue</Chip> : null}
                  <div className="saved-actions">
                    <IconButton
                      label={`Add ${item.title} to the demo queue`}
                      onClick={() => {
                        if (job) {
                          notify(`${item.title} is already in the demo queue.`);
                          return;
                        }
                        dispatch({ type: 'queue/add', id: item.id });
                        notify(`${item.title} added to the demo queue. No file is transferred.`);
                      }}
                      disabled={Boolean(job)}
                    >
                      <IconDownload size={16} />
                    </IconButton>
                    <IconButton
                      label={`Remove ${item.title} from your library`}
                      tone="danger"
                      onClick={() => {
                        dispatch({ type: 'library/remove', id: item.id });
                        notify(`Removed ${item.title} from your library.`);
                      }}
                    >
                      <IconTrash size={16} />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="library-foot">
            <Button
              variant="ghost"
              icon={<IconTrash size={15} />}
              onClick={() => {
                dispatch({ type: 'library/clear' });
                notify('Your library is now empty.');
              }}
            >
              Clear library
            </Button>
          </div>

          <DemoNotice>
            Saving a title only stores its id in this browser. Downloads are a demonstration: nothing is fetched and
            no installer is produced.
          </DemoNotice>
        </>
      )}
    </div>
  );
}
