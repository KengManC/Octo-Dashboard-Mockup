import React from 'react';
import {
  AccountIcon,
  ApplicationsIcon,
  CheckmarkIcon,
  ChatIcon,
  ConnectorIcon,
  DatabaseIcon,
  DesktopIcon,
  DocumentIcon,
  LockIcon,
  MobileIcon,
  MoneyIcon,
  SettingIcon,
  SyncIcon,
} from '@dynatrace/strato-icons';

const CloudIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M7 18h10.5a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.4 9.1 4.5 4.5 0 0 0 7 18Z" strokeLinejoin="round" />
  </svg>
);

const QrIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden>
    <path d="M3 3h7v7H3V3Zm2 2v3h3V5H5Zm9-2h7v7h-7V3Zm2 2v3h3V5h-3ZM3 14h7v7H3v-7Zm2 2v3h3v-3H5Zm9-2h3v3h-3v-3Zm4 0h3v2h-3v-2Zm-4 4h2v3h-2v-3Zm3 0h4v3h-4v-3Z" />
  </svg>
);

const map: Record<string, React.ComponentType> = {
  user: AccountIcon,
  monitor: DesktopIcon,
  gear: SettingIcon,
  cube: ApplicationsIcon,
  share: ConnectorIcon,
  db: DatabaseIcon,
  cloud: CloudIcon,
  phone: MobileIcon,
  lock: LockIcon,
  chat: ChatIcon,
  bank: MoneyIcon,
  qr: QrIcon,
  check: CheckmarkIcon,
  transfer: SyncIcon,
  receipt: DocumentIcon,
};

export function Icon({ name }: { name: string }) {
  const C = map[name] ?? ApplicationsIcon;
  return <C />;
}
