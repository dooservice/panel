import { Pipe, PipeTransform } from '@angular/core';
import { DeploymentFacts } from '../domain/deployment-facts';

@Pipe({ name: 'shortSha' })
export class ShortShaPipe implements PipeTransform {
  transform(sha: string | null): string {
    return DeploymentFacts.shortSha(sha);
  }
}
