/** Whether a tour's route, such as `/servers/:agentPk`, is the page open now. */
export class TourPath {
  static matches(pattern: string, segments: string[]): boolean {
    const parts = pattern.split('/').filter(part => part !== '');
    return parts.length === segments.length
      && parts.every((part, index) => part.startsWith(':') || part === segments[index]);
  }
}
