import { describe, expect, it } from 'vitest';
import { getExporter, listExporters, registerExporter } from './registry';

describe('exporter registry', () => {
  it('registers, retrieves, and lists exporters', () => {
    registerExporter({
      id: 'mock',
      label: 'Mock Exporter',
      export: () => Promise.resolve(new Blob(['ok'])),
    });
    expect(getExporter('mock')?.label).toBe('Mock Exporter');
    expect(listExporters().some((e) => e.id === 'mock')).toBe(true);
  });
});
