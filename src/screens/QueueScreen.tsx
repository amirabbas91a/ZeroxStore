import { formatBytes } from '../lib/format';
import { useRouter } from '../lib/router';
import { useApp, queueStats } from '../lib/store';
import { Button } from '../components/Button';
import { DemoNotice, EmptyState } from '../components/EmptyState';
import { QueueRow } from '../components/QueueRow';
import { IconDownload } from '../components/icons';

export function QueueScreen() {
  const { state, dispatch, notify } = useApp();
  const { go } = useRouter();
  const stats = queueStats(state);

  const finished = state.queue.filter((job) => job.state === 'complete').length;

  return (
    <div className="queue">
      <header className="screen-head">
        <div>
          <span className="eyebrow">
            <IconDownload size={13} /> Download queue
          </span>
          <h1 data-screen-heading tabIndex={-1}>
            Demo transfer queue
          </h1>
          <p>
            A working queue with a simulated transfer engine: each job advances through queued, transferring and
            complete, and remembers its position between visits.
          </p>
        </div>
        <div className="head-stats">
          <div className="head-stat">
            <span className="head-stat-value num">{stats.active}</span>
            <span className="head-stat-label">transferring</span>
          </div>
          <div className="head-stat">
            <span className="head-stat-value num">{stats.queued + stats.paused}</span>
            <span className="head-stat-label">waiting</span>
          </div>
          <div className="head-stat">
            <span className="head-stat-value num">{stats.complete}</span>
            <span className="head-stat-label">done</span>
          </div>
        </div>
      </header>

      <DemoNotice>
        This is a demonstration queue. Jobs advance on a timer to show the interface working; no data is
        transferred, no network request is made, and no installer is written to this device.
      </DemoNotice>

      {state.queue.length === 0 ? (
        <EmptyState
          icon={<IconDownload size={22} />}
          title="Nothing queued yet"
          description="Add any title from the catalog to watch its demo transfer run here. Nothing is downloaded: the queue exists to show how the interface behaves."
          action={
            <Button variant="primary" onClick={() => go('/catalog')}>
              Browse the catalog
            </Button>
          }
        />
      ) : (
        <>
          <div className="queue-summary glass">
            <div className="queue-summary-row">
              <span className="queue-summary-item">
                <span className="num">{formatBytes(stats.savedBytes)}</span> simulated
              </span>
              <span className="queue-summary-item">
                <span className="num">{state.queue.length}</span> job{state.queue.length === 1 ? '' : 's'}
              </span>
              <span className="queue-summary-item">
                <span className="num">{stats.savedBytes > 0 ? Math.round((stats.savedBytes / Math.max(1, state.queue.reduce((sum, job) => sum + job.total, 0))) * 100) : 0}%</span>{' '}
                overall
              </span>
            </div>
            <div className="queue-summary-actions">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (finished === 0) {
                    notify('No finished jobs to clear.');
                    return;
                  }
                  dispatch({ type: 'queue/clearFinished' });
                  notify(`Cleared ${finished} finished demo job${finished === 1 ? '' : 's'}.`);
                }}
              >
                Clear finished
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  dispatch({ type: 'queue/clear' });
                  notify('Queue emptied.');
                }}
              >
                Empty queue
              </Button>
            </div>
          </div>

          <ul className="queue-list" aria-label="Queue jobs" aria-live="polite">
            {state.queue.map((job) => (
              <QueueRow key={job.id} job={job} />
            ))}
          </ul>

          <p className="queue-note">
            Jobs persist through a reload: a transfer that was running resumes as queued, and paused or finished
            jobs keep their state.
          </p>
        </>
      )}
    </div>
  );
}
