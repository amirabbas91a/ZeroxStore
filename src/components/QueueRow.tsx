import { getItem } from '../lib/catalog';
import { formatBytes, formatPercent, formatSpeed } from '../lib/format';
import { itemPath, useRouter } from '../lib/router';
import { QUEUE_STATE_LABEL, useApp, type QueueJob } from '../lib/store';
import { ItemMonogram } from './artwork';
import { Button, IconButton } from './Button';
import { Chip } from './Chip';
import { IconClose, IconPause, IconPlay } from './icons';

interface QueueRowProps {
  job: QueueJob;
}

export function QueueRow({ job }: QueueRowProps) {
  const { dispatch } = useApp();
  const { go } = useRouter();
  const item = getItem(job.itemId);
  if (!item) return null;

  const ratio = job.total > 0 ? job.received / job.total : 0;
  const done = job.state === 'complete';
  const paused = job.state === 'paused';

  return (
    <li className={`queue-row${done ? ' is-complete' : ''}`}>
      <button
        type="button"
        className="queue-art"
        onClick={() => go(itemPath(item.id))}
        aria-label={`Open ${item.title}`}
      >
        <ItemMonogram item={item} />
      </button>

      <div className="queue-main">
        <div className="queue-head">
          <div className="queue-titles">
            <a
              href={`#${itemPath(item.id)}`}
              className="queue-title"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                go(itemPath(item.id));
              }}
            >
              {item.title}
            </a>
            <span className="queue-sub num">
              {item.version} · {formatBytes(item.sizeBytes)}
            </span>
          </div>
          <Chip tone={done ? 'good' : paused ? 'muted' : 'accent'} dot>
            {QUEUE_STATE_LABEL[job.state]}
          </Chip>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label={`Demo transfer for ${item.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ratio * 100)}
          aria-valuetext={`${formatPercent(ratio)} of a simulated transfer`}
        >
          <div className="progress-fill" style={{ width: `${Math.max(ratio * 100, done ? 100 : 0.6)}%` }}>
            <span className="progress-tip" aria-hidden="true" />
          </div>
        </div>

        <div className="queue-foot">
          <span className="queue-percent num">{formatPercent(ratio)}</span>
          <span className="queue-speed num">
            {done ? 'Demo complete' : paused ? 'Paused' : job.state === 'queued' ? 'Waiting' : formatSpeed(job.rate)}
          </span>
        </div>
      </div>

      <div className="queue-actions">
        {!done ? (
          paused || job.state === 'queued' ? (
            <IconButton
              label={`Resume demo transfer for ${item.title}`}
              onClick={() => dispatch({ type: 'queue/resume', id: job.id })}
              disabled={job.state === 'queued'}
            >
              <IconPlay size={16} />
            </IconButton>
          ) : (
            <IconButton
              label={`Pause demo transfer for ${item.title}`}
              onClick={() => dispatch({ type: 'queue/pause', id: job.id })}
            >
              <IconPause size={16} />
            </IconButton>
          )
        ) : null}
        <IconButton
          label={`Remove ${item.title} from the queue`}
          tone="danger"
          onClick={() => dispatch({ type: 'queue/remove', id: job.id })}
        >
          <IconClose size={16} />
        </IconButton>
      </div>
    </li>
  );
}

export function QueueEmptyAction() {
  const { go } = useRouter();
  return <Button variant="primary" onClick={() => go('/catalog')}>Browse the catalog</Button>;
}
