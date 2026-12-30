import React from "react";

export interface DozIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  strokeWidth?: number;
}

const baseProps = (props: DozIconProps) => {
  const { className = "h-4 w-4", strokeWidth = 1.75, ...rest } = props;
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
    ...rest,
  };
};

export function DozCheck(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

export function DozClose(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function DozArrowRight(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function DozArrowLeft(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function DozChevronDown(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function DozRefresh(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.8M20 4v4.8h-4.8" />
    </svg>
  );
}

export function DozExportCsv(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
    </svg>
  );
}

export function DozLogout(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M15 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8M11 12h9m0 0l-3-3m3 3l-3 3" />
    </svg>
  );
}

export function DozVaultLock(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DozPrivacyShield(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3Z" />
      <path d="M9.2 12.2l2 2 3.8-4" />
    </svg>
  );
}

export function DozSamdNotice(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3Z" />
      <path d="M12 8.5v4.2M12 16h.01" />
    </svg>
  );
}

export function DozWarnBadge(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export function DozDoneBadge(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.4l2.4 2.4 4.8-5" />
    </svg>
  );
}

export function DozZeroServer(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="4" y="5" width="16" height="5.5" rx="1.5" />
      <rect x="4" y="13.5" width="16" height="5.5" rx="1.5" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

export function DozVial(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="8.5" y="3" width="7" height="3" rx="0.8" />
      <rect x="6.5" y="6" width="11" height="14.5" rx="2.5" />
      <path d="M8.5 12.5h7" />
    </svg>
  );
}

export function DozSiteTarget(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
    </svg>
  );
}

export function DozDoctorReport(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" />
      <path d="M14 3.5v4h4M8.5 13h7M8.5 16.5h5" />
    </svg>
  );
}

export function DozPdfExport(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" />
      <path d="M12 11v6m0 0l-2.5-2.5M12 17l2.5-2.5" />
    </svg>
  );
}

export function DozHydration(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.5c2.8 3.8 6 7.3 6 10.7a6 6 0 1 1-12 0c0-3.4 3.2-6.9 6-10.7Z" />
    </svg>
  );
}

export function DozReminder(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4a5 5 0 0 0-5 5v3.6l-1.4 2.2a1 1 0 0 0 .85 1.5h11.1a1 1 0 0 0 .85-1.5L17 12.6V9a5 5 0 0 0-5-5Z" />
      <path d="M9.8 18.8a2.4 2.4 0 0 0 4.4 0" />
    </svg>
  );
}

export function DozLogClock(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function DozLiraReceipt(props: DozIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6 3.5h12v17l-2.5-1.6-2.5 1.6-2-1.6-2.5 1.6L6 20.5v-17Z" />
      <path d="M9.5 9h5M9.5 13h5" />
    </svg>
  );
}

/* Additional minimal DozNot icons for Bento Showcase */
export function DozNotBellIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <DozReminder className={className} />;
}

export function DozNotCheckIcon({ className = "h-3 w-3" }: { className?: string }) {
  return <DozCheck className={className} strokeWidth={2.2} />;
}

export function DozNotPlusIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function DozNotShareChatIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg {...baseProps({ className })}>
      <path d="M12 4.5c-4.4 0-8 3.1-8 7 0 1.6.6 3.1 1.7 4.3L4.5 19.5l4-1.3c1.1.4 2.3.6 3.5.6 4.4 0 8-3.1 8-7s-3.6-7.3-8-7.3Z" />
    </svg>
  );
}

export function DozNotMailIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg {...baseProps({ className })}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="m4.5 7 7.5 5.5L19.5 7" />
    </svg>
  );
}

export function DozNotPhoneIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg {...baseProps({ className })}>
      <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.8" />
      <path d="M10.5 18h3" />
    </svg>
  );
}

export function DozNotSyncIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg {...baseProps({ className })}>
      <path d="M7 9h10l-2.6-2.6M17 15H7l2.6 2.6" />
    </svg>
  );
}

export function DozNotCloudLockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg {...baseProps({ className })}>
      <path d="M7.5 18h9.2a3.8 3.8 0 0 0 .5-7.6A5.2 5.2 0 0 0 7.1 9.1 3.7 3.7 0 0 0 7.5 18Z" />
      <rect x="10.2" y="12.5" width="3.6" height="2.9" rx="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DozNotNoServerIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return <DozZeroServer className={className} />;
}
