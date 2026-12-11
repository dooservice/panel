import { Directive, inject } from '@angular/core';
import { IconInput } from './icon-input';

/** Inside a `ds-icon-input` it leaves room for the icon. */
@Directive({
  selector: 'input[dsInput]',
  host: {
    class: 'input',
    '[class.pl-8]': 'besideIcon',
  },
})
export class Input {
  protected readonly besideIcon = inject(IconInput, { optional: true }) !== null;
}
