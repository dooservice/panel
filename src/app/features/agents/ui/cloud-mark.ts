import { Directive, computed, input } from '@angular/core';
import type { CloudName } from '../domain/cloud.model';
import { CLOUD_LOGOS } from '../domain/constants';

/** Decorative: the cloud's name is always written beside it. */
@Directive({
  selector: '[dsCloudMark]',
  host: { '[attr.src]': 'source()', 'aria-hidden': 'true' },
})
export class CloudMark {
  readonly dsCloudMark = input.required<CloudName>();

  protected readonly source = computed(() => CLOUD_LOGOS[this.dsCloudMark()]);
}
