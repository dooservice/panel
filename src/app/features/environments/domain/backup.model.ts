import type { Signal } from '@angular/core';
import type { Api } from '@core/http/api-schemas';

type BackupType = Api<'BackupType'>;
export type BackupStatus = Api<'BackupState'>;
type BackupPlace = Api<'BackupPlace'>;
export type BackupOrigin = Api<'BackupOrigin'>;

type BackupKeptAs = 'daily' | 'weekly' | 'monthly' | 'manual' | 'pre_deploy' | 'suspicious' | 'floor';

export type Backup = Omit<Api<'BackupResponse'>, 'kept_as'> & { kept_as: BackupKeptAs[] };

export type RestoreCheck = Api<'RestoreCheckResponse'>;

export type BackupPage = Omit<Api<'BackupPageResponse'>, 'items'> & { items: Backup[] };

/** Every page of an environment's backups, joined. */
export type BackupList = Omit<BackupPage, 'items' | 'next_before'> & { backups: Backup[] };

export type BackupDownloadReply = Api<'BackupDownloadResponse'>;

export type MultipartUpload = Api<'MultipartUploadResponse'>;

export type BackupWhere = 'server' | BackupPlace;

/** A text key of `backups` and its values. */
export interface KeptReason {
  key: string;
  values?: Record<string, string | number>;
}

export interface CreateBackupRequest {
  envId: string;
  backupType: BackupType;
  description: string;
}

export interface RestoreBackupRequest {
  backupId: string;
  envId: string;
  origin: BackupOrigin;
}

export type UploadedPart = Api<'UploadedPart'>;

export interface MultipartCompletion {
  envId: string;
  backupId: string;
  destination: string;
  objectKey: string;
  uploadId: string;
  parts: UploadedPart[];
  fileSize: number;
}

export type UploadPhase = 'select' | 'uploading' | 'importing';

export type BackupKind = 'full' | 'database';

export interface PreparingDownload {
  backupId: string;
  jobId: string;
}

export interface BackupDownload {
  start: (backupId: string) => void;
  busy: Signal<boolean>;
}

export interface NewBackupValues {
  backupType: BackupKind;
  description: string;
}
