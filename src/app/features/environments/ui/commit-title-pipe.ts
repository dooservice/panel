import { Pipe, PipeTransform } from '@angular/core';
import { DeploymentFacts } from '../domain/deployment-facts';

@Pipe({ name: 'commitTitle' })
export class CommitTitlePipe implements PipeTransform {
  transform(message: string): string {
    return DeploymentFacts.commitTitle(message);
  }
}
