import { Service, inject } from '@angular/core';
import { type InfiniteData, QueryClient, injectInfiniteQuery, injectMutation } from '@tanstack/angular-query';
import { ApiClient } from '@core/http/api-client';
import type {
  BackupDownloadReply, BackupList, BackupPage, CreateBackupRequest, MultipartCompletion, MultipartUpload,
  RestoreBackupRequest,
} from '../domain/backup.model';
import { BACKUPS_PAGE, BACKUPS_STALE_MS } from '../domain/constants';
import type { JobDispatched } from '../domain/environment.model';
import { EnvironmentKeys } from './environment-keys';

/** Every method must run in an injection context. */
@Service()
export class Backups {
  private readonly api = inject(ApiClient);
  private readonly queryClient = inject(QueryClient);

  /** Newest first, a page at a time; idle while `envId` is empty. */
  list(projectId: () => string, envId: () => string) {
    return injectInfiniteQuery(() => ({
      queryKey: EnvironmentKeys.backups(projectId(), envId()),
      queryFn: ({ pageParam }: { pageParam: string }) => this.api.get<BackupPage>(`/projects/${projectId()}/backups`, {
        environment_id: envId(), limit: BACKUPS_PAGE, before: pageParam,
      }),
      initialPageParam: '',
      getNextPageParam: (page: BackupPage) => page.next_before ?? undefined,
      select: (data: InfiniteData<BackupPage, string>) => this.joined(data),
      enabled: Boolean(projectId()) && Boolean(envId()),
      staleTime: BACKUPS_STALE_MS,
    }));
  }

  create(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ envId, backupType, description }: CreateBackupRequest) =>
        this.api.post<JobDispatched>(`/projects/${projectId()}/backups`, {
          environment_id: envId, backup_type: backupType, description,
        }),
      onSuccess: (_: JobDispatched, { envId }: CreateBackupRequest) => this.refresh(projectId(), envId),
    }));
  }

  restore(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ backupId, envId, origin }: RestoreBackupRequest) =>
        this.api.post<JobDispatched>(`/projects/${projectId()}/backups/${backupId}/actions/restore`, { environment_id: envId, origin }),
    }));
  }

  /** A link to download the backup, or the job that prepares it first. */
  downloadUrl(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (backupId: string) => this.api.get<BackupDownloadReply>(`/projects/${projectId()}/backups/${backupId}/download-url`),
    }));
  }

  multipartUrl(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: ({ envId, fileSize }: { envId: string; fileSize: number }) =>
        this.api.post<MultipartUpload>(`/projects/${projectId()}/backups/multipart-url`, { environment_id: envId, file_size: fileSize }),
    }));
  }

  completeMultipart(projectId: () => string) {
    return injectMutation(() => ({
      mutationFn: (upload: MultipartCompletion) => this.api.post<JobDispatched>(`/projects/${projectId()}/backups/multipart-complete`, {
        environment_id: upload.envId,
        backup_id: upload.backupId,
        destination: upload.destination,
        object_key: upload.objectKey,
        upload_id: upload.uploadId,
        parts: upload.parts,
        file_size: upload.fileSize,
        description: '',
      }),
      onSuccess: (_: JobDispatched, { envId }: MultipartCompletion) => this.refresh(projectId(), envId),
    }));
  }

  private joined(data: InfiniteData<BackupPage, string>): BackupList {
    const [first] = data.pages;
    return {
      backups: data.pages.flatMap(page => page.items),
      last_check: first?.last_check ?? null,
      origins: first?.origins ?? false,
      unavailable: first?.unavailable ?? false,
    };
  }

  private refresh(projectId: string, envId: string): Promise<void> {
    return this.queryClient.invalidateQueries({ queryKey: EnvironmentKeys.backups(projectId, envId) });
  }
}
