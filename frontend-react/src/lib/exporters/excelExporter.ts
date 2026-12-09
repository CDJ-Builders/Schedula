import type { Schedule } from '../../api/schemas/schedule';
import type { Exporter, ExportOptions } from './registry';

export const excelExporter: Exporter = {
  id: 'excel',
  label: 'Export Excel (.xlsx)',
  async export(schedule: Schedule, options?: ExportOptions): Promise<Blob> {
    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(schedule.name.slice(0, 31) || 'Schedule');

    sheet.columns = [
      { header: 'Title', key: 'title', width: 28 },
      { header: 'Weekdays', key: 'weekdays', width: 24 },
      { header: 'Start', key: 'start', width: 12 },
      { header: 'End', key: 'end', width: 12 },
      { header: 'Modality', key: 'modality', width: 14 },
      { header: 'Room', key: 'room', width: 16 },
      { header: 'Instructor', key: 'instructor', width: 20 },
    ];

    for (const block of schedule.blocks ?? []) {
      sheet.addRow({
        title: block.title ?? '',
        weekdays: (block.weekdays ?? []).join(', '),
        start: block.start_time ?? '',
        end: block.end_time ?? '',
        modality: block.modality ?? '',
        room: block.room ?? '',
        instructor: block.instructor ?? '',
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    if (typeof document !== 'undefined' && options?.filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = options.filename;
      a.click();
      URL.revokeObjectURL(url);
    }

    return blob;
  },
};
