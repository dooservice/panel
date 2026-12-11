import { Component } from '@angular/core';
import { BrnCommand } from '@spartan-ng/brain/command';

/** A searchable list: holds a `ds-command-input`, and `dsCommandItem`s inside a `dsCommandList`. */
@Component({
  selector: 'ds-command',
  hostDirectives: [{ directive: BrnCommand, inputs: ['filter'] }],
  template: '<ng-content />',
  host: {
    class: 'flex h-full w-full flex-col overflow-hidden rounded-md bg-card dark:bg-zinc-900 text-foreground dark:text-zinc-50',
  },
})
export class Command {}
