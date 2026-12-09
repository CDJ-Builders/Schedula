import type { Schedule } from '../../api/schemas/schedule';

export interface ExportOptions {
  element?: HTMLElement | null;
  format?: 'png' | 'pdf';
  filename?: string;
}

export interface Exporter {
  id: string;
  label: string;
  export: (schedule: Schedule, options?: ExportOptions) => Promise<Blob | undefined>;
}

const registry = new Map<string, Exporter>();

export function registerExporter(exporter: Exporter): void {
  registry.set(exporter.id, exporter);
}

export function getExporter(id: string): Exporter | undefined {
  return registry.get(id);
}

export function listExporters(): Exporter[] {
  return [...registry.values()];
}
