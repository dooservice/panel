import { Directive } from '@angular/core';
import { BrnCommandItem } from '@spartan-ng/brain/command';

/** The search matches against its `value`. */
@Directive({
  selector: 'button[dsCommandItem]',
  hostDirectives: [{ directive: BrnCommandItem, inputs: ['value', 'disabled'], outputs: ['selected'] }],
  host: {
    class: 'relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none '
      + 'data-[selected=true]:bg-muted dark:data-[selected=true]:bg-zinc-800 data-[selected=true]:text-foreground dark:data-[selected=true]:text-zinc-50 '
      + 'data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[hidden]:hidden',
  },
})
export class CommandItem {}
