/** Must match the agent's sizing. Only for the wizard, where there is no project to ask yet. */
export class WorkerMemory {
  static gigabytesFor(workers: number): number {
    if (workers <= 0) {
      return 0;
    }
    return Math.ceil((1024 + workers * 512) * 1.25 / 1024);
  }
}
