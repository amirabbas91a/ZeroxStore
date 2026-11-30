import { useApp } from '../lib/store';
import { useRouter } from '../lib/router';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { DemoNotice } from '../components/EmptyState';
import { IconCheck, IconController, IconSparkle } from '../components/icons';

interface ToggleRowProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ label, description, value, onChange }: ToggleRowProps) {
  return (
    <div className="setting-row">
      <div className="setting-text">
        <span className="setting-label">{label}</span>
        <span className="setting-desc">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        className={`switch${value ? ' is-on' : ''}`}
        onClick={() => onChange(!value)}
        data-nav
      >
        <span className="switch-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

interface ChoiceRowProps<T extends string> {
  label: string;
  description: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (next: T) => void;
}

function ChoiceRow<T extends string>({ label, description, value, options, onChange }: ChoiceRowProps<T>) {
  return (
    <div className="setting-row">
      <div className="setting-text">
        <span className="setting-label">{label}</span>
        <span className="setting-desc">{description}</span>
      </div>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            className={`segment${value === option.value ? ' is-active' : ''}`}
            onClick={() => onChange(option.value)}
            data-nav
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const { state, dispatch, notify } = useApp();
  const { go } = useRouter();
  const { settings } = state;

  return (
    <div className="settings">
      <header className="screen-head">
        <div>
          <span className="eyebrow">
            <IconSparkle size={13} /> Settings
          </span>
          <h1 data-screen-heading tabIndex={-1}>
            Make it yours
          </h1>
          <p>
            Display and navigation preferences are stored in this browser. Reduced motion and transparency are
            also honoured automatically from your system settings.
          </p>
        </div>
      </header>

      <div className="settings-grid">
        <section className="glass settings-panel" aria-labelledby="appearance-heading">
          <h2 id="appearance-heading">Appearance</h2>

          <ChoiceRow
            label="Motion"
            description="Full motion animates the atmosphere and page transitions. Reduced keeps only instant state changes."
            value={settings.motion}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'reduced', label: 'Reduced' },
            ]}
            onChange={(motion) => {
              dispatch({ type: 'settings/patch', patch: { motion } });
              notify(motion === 'reduced' ? 'Motion reduced.' : 'Full motion enabled.');
            }}
          />

          <ChoiceRow
            label="Glass intensity"
            description="Soft glass lowers blur and saturation, which is lighter on older devices and on a low-power console."
            value={settings.glass}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'soft', label: 'Soft' },
            ]}
            onChange={(glass) => dispatch({ type: 'settings/patch', patch: { glass } })}
          />

          <ChoiceRow
            label="Density"
            description="Compact tightens spacing so more titles fit on screen at once."
            value={settings.density}
            options={[
              { value: 'comfortable', label: 'Comfortable' },
              { value: 'compact', label: 'Compact' },
            ]}
            onChange={(density) => dispatch({ type: 'settings/patch', patch: { density } })}
          />

          <ChoiceRow
            label="Text size"
            description="Large raises the whole type scale, which helps when the screen is across the room."
            value={settings.textSize}
            options={[
              { value: 'default', label: 'Default' },
              { value: 'large', label: 'Large' },
            ]}
            onChange={(textSize) => dispatch({ type: 'settings/patch', patch: { textSize } })}
          />
        </section>

        <section className="glass settings-panel" aria-labelledby="nav-heading">
          <h2 id="nav-heading">Navigation</h2>

          <ToggleRow
            label="Controller navigation"
            description="D-pad and left stick move focus, the primary button activates, the secondary goes back. Requires a connected controller."
            value={settings.controller}
            onChange={(controller) => {
              dispatch({ type: 'settings/patch', patch: { controller } });
              notify(controller ? 'Controller navigation enabled.' : 'Controller navigation disabled.');
            }}
          />

          <div className="shortcut-list">
            <h3>Keyboard shortcuts</h3>
            <dl>
              <div>
                <dt>
                  <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>
                </dt>
                <dd>Move focus by direction</dd>
              </div>
              <div>
                <dt>
                  <kbd>Enter</kbd> / <kbd>Space</kbd>
                </dt>
                <dd>Activate the focused control</dd>
              </div>
              <div>
                <dt>
                  <kbd>Esc</kbd>
                </dt>
                <dd>Step back a screen</dd>
              </div>
              <div>
                <dt>
                  <kbd>/</kbd>
                </dt>
                <dd>Jump to catalog search</dd>
              </div>
              <div>
                <dt>
                  <kbd>Tab</kbd>
                </dt>
                <dd>Move on to the next control in order</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="glass settings-panel" aria-labelledby="data-heading">
          <h2 id="data-heading">Your data</h2>
          <p className="settings-lead">
            Library, queue and preferences live in this browser's local storage. Clearing them cannot be undone.
          </p>

          <div className="setting-actions">
            <Button
              variant="ghost"
              onClick={() => {
                dispatch({ type: 'library/clear' });
                notify('Library cleared.');
              }}
              disabled={state.library.length === 0}
            >
              Clear library ({state.library.length})
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                state.queue.forEach((job) => dispatch({ type: 'queue/remove', id: job.id }));
                notify('Queue cleared.');
              }}
              disabled={state.queue.length === 0}
            >
              Clear queue ({state.queue.length})
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                dispatch({ type: 'state/reset' });
                notify('Library and queue reset. Display settings kept.');
              }}
            >
              Reset everything
            </Button>
          </div>
        </section>

        <section className="glass settings-panel settings-about" aria-labelledby="about-heading">
          <h2 id="about-heading">About this catalog</h2>
          <div className="about-badges">
            <Chip tone="accent">Sample data</Chip>
            <Chip tone="warn">Demo downloads</Chip>
            <Chip tone="neutral">Web edition 2.1.0</Chip>
          </div>
          <p>
            ZeroxStore lists legal, freely distributable homebrew: open-source or otherwise publicly licensed
            software that its developer publishes themselves. Every entry here is an original, fictional sample
            written in the shape of a real listing, so the interface can be judged honestly without attributing a
            version number or compatibility claim to anyone's actual project.
          </p>
          <p>
            This site ships no game files, no BIOS files and no leaked content, and it is not affiliated with,
            endorsed by or connected to any console manufacturer. All artwork is generated from the interface's own
            geometry: no third-party images are used.
          </p>
          <ul className="about-list">
            <li>
              <IconCheck size={14} /> Downloads are simulated; nothing is transferred.
            </li>
            <li>
              <IconCheck size={14} /> Library, queue and preferences stay on this device.
            </li>
            <li>
              <IconController size={14} /> Keyboard and controller navigation work throughout.
            </li>
          </ul>
          <div className="about-actions">
            <Button variant="primary" onClick={() => go('/catalog')}>
              Back to the catalog
            </Button>
          </div>
        </section>
      </div>

      <DemoNotice />
    </div>
  );
}
