import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHardDrive, lucideUnplug, lucideUpload } from '@ng-icons/lucide';
import { TranslatePipe } from '@core/i18n/translate-pipe';
import { ProjectPermissions, Projects } from '@features/projects';
import { Button } from '@shared/ui/button';
import { ContentSkeleton } from '@shared/ui/content-skeleton';
import { EmptyState } from '@shared/ui/empty-state';
import { LoadFailure } from '@shared/ui/load-failure';
import { BackupDownloads } from '../data/backup-downloads';
import { Backups } from '../data/backups';
import type { Backup } from '../domain/backup.model';
import type { Environment } from '../domain/environment.model';
import { BackupDetailDialog } from '../ui/backup-detail-dialog';
import { BackupTable } from '../ui/backup-table';
import { BackupsSummary } from '../ui/backups-summary';
import { TabNotice } from '../ui/tab-notice';
import { CreateBackupDialog } from './create-backup-dialog';
import { RestoreBackupDialog } from './restore-backup-dialog';
import { UploadBackupDialog } from './upload-backup-dialog';

@Component({
  selector: 'ds-env-backups-tab',
  imports: [
    NgIcon, TranslatePipe, Button, ContentSkeleton, LoadFailure, EmptyState, BackupDetailDialog, BackupTable, BackupsSummary, TabNotice,
    CreateBackupDialog, RestoreBackupDialog, UploadBackupDialog,
  ],
  viewProviders: [provideIcons({ lucideHardDrive, lucideUnplug, lucideUpload })],
  template: `
    @if (env(); as env) {
      <div class="space-y-4">
        @if (backups().length > 0) {
          <ds-backups-summary [backups]="backups()" [check]="listed()?.last_check ?? null" [timezone]="env.config.timezone" />
        }
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-sm text-muted-foreground">
            @if (!listed()?.unavailable) {
              {{ 'backups:count' | translate: { count: current().length } }}
            }
          </p>
          <div class="flex items-center gap-2">
            @if (dropped() > 0) {
              <button dsButton variant="ghost" type="button" (click)="showDropped.set(!showDropped())">
                {{ showDropped() ? ('backups:hideDropped' | translate) : ('backups:showDropped' | translate: { count: dropped() }) }}
              </button>
            }
            @if (canCreate() && !project()?.locked) {
              <button dsButton variant="outline" type="button" (click)="uploading.set(true)">
                <ng-icon name="lucideUpload" size="0.875rem" />
                {{ 'backups:upload' | translate }}
              </button>
            }
            @if (canCreate()) {
              <button dsButton type="button" (click)="creating.set(true)">
                <ng-icon name="lucideHardDrive" size="0.875rem" />
                {{ 'backups:create' | translate }}
              </button>
            }
          </div>
        </div>

        @if (pages.isPending()) {
          <ds-content-skeleton />
        } @else if (pages.isError()) {
          <ds-load-failure [error]="pages.error()" (retry)="pages.refetch()" />
        } @else if (listed()?.unavailable) {
          <ds-empty-state icon="lucideUnplug" [title]="'backups:unavailable' | translate" />
        } @else if (shown().length === 0) {
          <ds-empty-state icon="lucideHardDrive" [title]="'backups:noBackupsYet' | translate" />
        } @else {
          <ds-backup-table
            [backups]="shown()"
            [timezone]="env.config.timezone"
            [canDownload]="canDownload()"
            [canRestore]="canRestore()"
            [downloading]="download.busy()"
            (view)="viewing.set($event)"
            (download)="download.start($event.id)"
            (restore)="restoring.set($event)"
          />
        }

        @if (pages.hasNextPage()) {
          <div class="flex justify-center">
            <button dsButton variant="outline" type="button" [loading]="pages.isFetchingNextPage()" (click)="pages.fetchNextPage()">
              {{ 'common:loadMore' | translate }}
            </button>
          </div>
        }
      </div>

      <ds-backup-detail-dialog
        [backup]="viewing()"
        [all]="backups()"
        [production]="env.mode === 'production'"
        [timezone]="env.config.timezone"
        [canRestore]="canRestore()"
        [canDownload]="canDownload()"
        (restore)="restoreFromDetail($event)"
        (download)="download.start($event.id)"
        (closed)="viewing.set(null)"
      />
      <ds-create-backup-dialog [(open)]="creating" [env]="env" [projectId]="projectId()" />
      <ds-upload-backup-dialog [(open)]="uploading" [env]="env" [projectId]="projectId()" />
      <ds-restore-backup-dialog
        [backup]="restoring()"
        [env]="env"
        [projectId]="projectId()"
        [origins]="listed()?.origins ?? false"
        (closed)="restoring.set(null)"
      />
    } @else {
      <ds-tab-notice>{{ 'environments:selectFirst' | translate }}</ds-tab-notice>
    }
  `,
})
export class EnvBackupsTab {
  private readonly permissions = inject(ProjectPermissions);

  readonly env = input.required<Environment | null>();
  readonly projectId = input.required<string>();

  protected readonly pages = inject(Backups).list(this.projectId, () => this.env()?.id ?? '');
  protected readonly download = inject(BackupDownloads).track(this.projectId);
  protected readonly project = inject(Projects).byId(this.projectId);
  protected readonly canCreate = this.permissions.can('backup:create', this.projectId);
  protected readonly canDownload = this.permissions.can('backup:download', this.projectId);
  protected readonly canRestore = this.permissions.canWhenUnlocked('backup:restore', this.projectId);

  protected readonly showDropped = signal(false);
  protected readonly viewing = signal<Backup | null>(null);
  protected readonly restoring = signal<Backup | null>(null);
  protected readonly creating = signal(false);
  protected readonly uploading = signal(false);

  protected readonly listed = computed(() => this.pages.data());
  protected readonly backups = computed(() => this.listed()?.backups ?? []);
  protected readonly current = computed(() => this.backups().filter(backup => backup.status !== 'dropped'));
  protected readonly shown = computed(() => (this.showDropped() ? this.backups() : this.current()));
  protected readonly dropped = computed(() => this.backups().length - this.current().length);

  protected restoreFromDetail(backup: Backup): void {
    this.viewing.set(null);
    this.restoring.set(backup);
  }
}
