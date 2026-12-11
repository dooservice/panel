import { Component } from '@angular/core';

/** A turning arc, sized by its `class` like any svg: `<svg dsSpinner class="h-4 w-4" />`. */
@Component({
  selector: 'svg[dsSpinner]',
  template: '<svg:path d="M21 12a9 9 0 1 1-6.219-8.56" />',
  host: {
    class: 'animate-spin',
    width: '24',
    height: '24',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  },
})
export class Spinner {}
