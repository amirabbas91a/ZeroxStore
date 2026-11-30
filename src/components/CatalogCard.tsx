import { memo } from 'react';
import type { HomebrewItem } from '../lib/types';
import { STATUS_META } from '../lib/catalog';
import { formatBytes, formatFirmware, formatDate } from '../lib/format';
import { itemPath, useRouter } from '../lib/router';
import { useApp, queueJobFor } from '../lib/store';
import { ItemArtwork } from './artwork';
import { Chip } from './Chip';
import { IconArrowRight, IconCheck, IconClock, IconDownload, IconStar } from './icons';

interface CatalogCardProps {
  item: HomebrewItem;
}

/**
 * A catalog tile. The title is the only link, so screen readers hear one clear
 * destination; the whole card is clickable for pointer and controller alike.
 */
export const CatalogCard = memo(function CatalogCard({ item }: CatalogCardProps) {
  const { go } = useRouter();
  const { state } = useApp();
  const status = STATUS_META[item.status];
  const inLibrary = state.library.includes(item.id);
  const job = queueJobFor(state, item.id);

  const open = () => go(itemPath(item.id));

  return (
    <article className="card glass glass-hover" data-nav>
      <div className="card-art-wrap">
        <ItemArtwork item={item} className="card-art" />
        <div className="card-badges">
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
          {inLibrary ? (
            <span className="card-flag" title="In your library">
              <IconCheck size={13} />
              <span className="visually-hidden">In your library</span>
            </span>
          ) : null}
        </div>
        {job ? (
          <span className={`card-job card-job-${job.state}`}>
            {job.state === 'complete' ? (
              <>
                <IconCheck size={12} /> Demo done
              </>
            ) : (
              <>
                <IconDownload size={12} /> Demo queued
              </>
            )}
          </span>
        ) : null}
      </div>

      <div className="card-body">
        <div className="card-meta-top">
          <span className="card-category">{item.category}</span>
          <span className="card-sep" aria-hidden="true">
            ·
          </span>
          <span className="card-size num">{formatBytes(item.sizeBytes)}</span>
        </div>

        <h3 className="card-title">
          <a
            href={`#${itemPath(item.id)}`}
            className="card-link"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              open();
            }}
          >
            {item.title}
          </a>
        </h3>

        <p className="card-dev">{item.developer}</p>
        <p className="card-blurb">{item.blurb}</p>

        <div className="card-foot">
          <span className="card-fw" title={`Tested on ${item.firmware.tested.join(', ')}`}>
            <IconStar size={12} />
            {formatFirmware(item.firmware.min, item.firmware.max)}
          </span>
          <span className="card-updated num" title={`Last release ${formatDate(item.updated)}`}>
            <IconClock size={12} />
            {formatDate(item.updated)}
          </span>
          <span className="card-go" aria-hidden="true">
            <IconArrowRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
});
