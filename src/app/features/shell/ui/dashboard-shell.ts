import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SHELL_BANNER } from '@app/extensions';
import { ProposalsBanner } from '@features/ai';
import { AccountMenu } from '@features/auth';
import { JobsIndicator } from '@features/jobs';
import { OrgSwitcher } from '@features/orgs';
import { BreadcrumbItem } from '@shared/ui/breadcrumb-item';
import { BreadcrumbList } from '@shared/ui/breadcrumb-list';
import { BreadcrumbPage } from '@shared/ui/breadcrumb-page';
import { BreadcrumbSeparator } from '@shared/ui/breadcrumb-separator';
import { LazyOutlet } from '@shared/ui/lazy-outlet';
import { Logo } from '@shared/ui/logo';
import { RouteErrorScreen } from '@shared/ui/route-error-screen';
import { Skeleton } from '@shared/ui/skeleton';
import { DashboardFrame } from '../dashboard-frame';

@Component({
  selector: 'ds-dashboard-shell',
  imports: [
    NgTemplateOutlet, RouterLink, RouterOutlet, Logo, RouteErrorScreen, Skeleton, BreadcrumbList, BreadcrumbItem, BreadcrumbPage,
    BreadcrumbSeparator, LazyOutlet, ProposalsBanner, JobsIndicator, OrgSwitcher, AccountMenu,
  ],
  templateUrl: './dashboard-shell.html',
})
export class DashboardShell {
  protected readonly frame = inject(DashboardFrame);
  protected readonly banner = SHELL_BANNER;
}
