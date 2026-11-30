/**
 * Domain types for the ZeroxStore homebrew catalog.
 *
 * Every entry describes legal, freely distributable homebrew: open-source or
 * otherwise publicly licensed software that its developer publishes themselves.
 */

export type Category = 'Games' | 'Apps' | 'Tools' | 'Media' | 'Emulators';

/** Where a project is in its own release cycle. */
export type UpdateStatus = 'current' | 'update' | 'beta' | 'early';

/** How much of the console a title asks for, as its developer documents it. */
export type Sandbox = 'sandboxed' | 'full';

export interface FirmwareRange {
  /** Lowest system firmware the build is documented to run on. */
  min: string;
  /** Highest system firmware the developer has tested. */
  max: string;
  /** Firmware versions the developer names in their release notes. */
  tested: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string[];
}

export interface HomebrewItem {
  id: string;
  title: string;
  developer: string;
  category: Category;
  /** Current published version. */
  version: string;
  sizeBytes: number;
  firmware: FirmwareRange;
  status: UpdateStatus;
  license: string;
  /** ISO date of the latest release. */
  updated: string;
  tags: string[];
  /** One line, used on cards and rails. */
  blurb: string;
  /** Two or three sentences, used on the detail screen. */
  description: string;
  features: string[];
  changelog: ChangelogEntry[];
  sandbox: Sandbox;
  /** Picked for the home screen hero rotation. */
  featured?: boolean;
  /** Base hue (0-360) for this item's generated artwork. */
  hue: number;
}
