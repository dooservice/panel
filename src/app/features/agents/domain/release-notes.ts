import type { Agent, ReleaseNote } from './agent.model';

export class ReleaseNotes {
  /** The notes of the agent versions and platforms the server has not reached yet. */
  static coming(agent: Agent, notes: ReleaseNote[]): ReleaseNote[] {
    const applied = agent.platform.applied;
    return notes.filter(note => note.kind === 'agent'
      ? !agent.agent_version || ReleaseNotes.isNewer(note.version, agent.agent_version)
      : !applied || note.platform > applied);
  }

  static linesIn(note: ReleaseNote, language: string): string[] {
    const base = language.split('-')[0];
    return note.lines[base] ?? note.lines['en'] ?? Object.values(note.lines)[0] ?? [];
  }

  private static isNewer(version: string, than: string): boolean {
    const left = version.split('.').map(Number);
    const right = than.split('.').map(Number);
    for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
      const difference = (left[index] ?? 0) - (right[index] ?? 0);
      if (difference) {
        return difference > 0;
      }
    }
    return false;
  }
}
