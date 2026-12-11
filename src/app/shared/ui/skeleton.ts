import { Component } from '@angular/core';

@Component({
  selector: 'ds-skeleton',
  template: '',
  host: { 'aria-hidden': 'true', class: 'block animate-pulse rounded bg-muted dark:bg-zinc-800' },
})
export class Skeleton {}
