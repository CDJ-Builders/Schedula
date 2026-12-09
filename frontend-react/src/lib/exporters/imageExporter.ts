import type { Schedule } from '../../api/schemas/schedule';
import type { Exporter, ExportOptions } from './registry';

export const imageExporter: Exporter = {
  id: 'image',
  label: 'Export Image (PNG)',
  async export(schedule: Schedule, options?: ExportOptions): Promise<Blob> {
    const target = options?.element;
    if (!target) {
      throw new Error('No timetable element provided for image export.');
    }

    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(target, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: false,
    });

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Failed to render PNG image.'));
      }, 'image/png');
    });

    if (typeof document !== 'undefined') {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = options.filename || `${schedule.name || 'schedule'}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }

    return blob;
  },
};
