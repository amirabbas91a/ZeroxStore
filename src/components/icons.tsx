import type { SVGProps } from 'react';

/** Original line icons, drawn for this interface. 24px grid, 1.6 stroke. */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function IconHome(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 19Z" />
      <path d="M9.4 20.4v-5.6h5.2v5.6" />
    </Icon>
  );
}

export function IconGrid(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.4" y="3.4" width="7.2" height="7.2" rx="1.8" />
      <rect x="13.4" y="3.4" width="7.2" height="7.2" rx="1.8" />
      <rect x="3.4" y="13.4" width="7.2" height="7.2" rx="1.8" />
      <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="1.8" />
    </Icon>
  );
}

export function IconLibrary(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.6 4.4v15.2" />
      <path d="M9.4 4.4v15.2" />
      <path d="m14.2 5.4 4.4 13.4" />
    </Icon>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.8v10.4" />
      <path d="m8 10.6 4 3.8 4-3.8" />
      <path d="M4.6 16.4v1.8a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-1.8" />
    </Icon>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 3.2v2.2M12 18.6v2.2M4.4 12H2.2M21.8 12h-2.2M6.6 6.6 5 5M19 19l-1.6-1.6M17.4 6.6 19 5M5 19l1.6-1.6" />
    </Icon>
  );
}

export function IconStar(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9l-5.3 2.8L7.8 14 3.5 9.8l5.9-.8Z" />
    </Icon>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="10.8" cy="10.8" r="6.4" />
      <path d="m15.6 15.6 4 4" />
    </Icon>
  );
}

export function IconArrowLeft(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19 12H5.4" />
      <path d="m11 5.6-5.6 6.4 5.6 6.4" />
    </Icon>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 12h13.6" />
      <path d="m13 5.6 5.6 6.4L13 18.4" />
    </Icon>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12.4 4.6 4.6L19 6.8" />
    </Icon>
  );
}

export function IconAlert(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4.6 21 19.4H3Z" />
      <path d="M12 10v4" />
      <path d="M12 16.8h.01" />
    </Icon>
  );
}

export function IconPause(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9.4 5.6v12.8" />
      <path d="M14.6 5.6v12.8" />
    </Icon>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.6 5.4 19 12 7.6 18.6Z" />
    </Icon>
  );
}

export function IconClose(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6.4 6.4 11.2 11.2" />
      <path d="M17.6 6.4 6.4 17.6" />
    </Icon>
  );
}

export function IconSparkle(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.6c.7 4.2 2.2 5.7 6.4 6.4-4.2.7-5.7 2.2-6.4 6.4-.7-4.2-2.2-5.7-6.4-6.4 4.2-.7 5.7-2.2 6.4-6.4Z" />
      <path d="M18.4 15.6c.36 2.1 1.1 2.84 3.2 3.2-2.1.36-2.84 1.1-3.2 3.2-.36-2.1-1.1-2.84-3.2-3.2 2.1-.36 2.84-1.1 3.2-3.2Z" />
    </Icon>
  );
}

export function IconFilter(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 6.4h16" />
      <path d="M7 12h10" />
      <path d="M10 17.6h4" />
    </Icon>
  );
}

export function IconController(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.4 8.4h9.2a4.4 4.4 0 0 1 4.3 5.3l-.6 3.1a2.4 2.4 0 0 1-4.1 1.2l-1.4-1.5H9.2l-1.4 1.5a2.4 2.4 0 0 1-4.1-1.2l-.6-3.1a4.4 4.4 0 0 1 4.3-5.3Z" />
      <path d="M8.2 12.4h.01M6.4 12.4h.01" />
      <path d="M16 11.6h.01M17.6 12.4h.01" />
    </Icon>
  );
}

export function IconChip(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="6.6" y="6.6" width="10.8" height="10.8" rx="2" />
      <path d="M10 3.6v3M14 3.6v3M10 17.4v3M14 17.4v3M3.6 10h3M3.6 14h3M17.4 10h3M17.4 14h3" />
    </Icon>
  );
}

export function IconClock(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.6V12l3 1.8" />
    </Icon>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.8 7.2h14.4" />
      <path d="M9.4 7.2V5.4a1.2 1.2 0 0 1 1.2-1.2h2.8a1.2 1.2 0 0 1 1.2 1.2v1.8" />
      <path d="M6.6 7.2 7.4 19a1.4 1.4 0 0 0 1.4 1.3h6.4A1.4 1.4 0 0 0 16.6 19l.8-11.8" />
      <path d="M10.4 10.8v5.6M13.6 10.8v5.6" />
    </Icon>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}
