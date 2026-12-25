import { run } from './supabase';
import { today } from '../../src/lib/booking';

// Parts shared by the Excel files of the admin website

const PAGE = 1000; // the database returns at most this many rows at a time

/** Every row of `query()`, however many. The query must have a fixed order. */
export async function allRows(query) {
  const rows = [];
  for (;;) {
    const page = await run(query().range(rows.length, rows.length + PAGE - 1));
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

// Excel has no time zones: the file holds the date and time as read on a clock in India
const IST = 5.5 * 60 * 60 * 1000;
export const day = (date) => new Date(`${date}T00:00:00Z`);
export const moment = (at) => (at ? new Date(new Date(at).getTime() + IST) : null);

export const DATE = { type: Date, format: 'dd mmm yyyy', align: 'left' };
export const TIME = { type: Date, format: 'dd mmm yyyy h:mm AM/PM', align: 'left' };
export const NUMBER = { type: Number };
// 1,25,000 rather than 125,000
export const MONEY = { type: Number, format: '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0' };
export const TEXT = { type: String, format: '@' }; // keeps + and 0 at the start of phone numbers
export const LONG = { ...TEXT, wrap: true };

const line = { borderStyle: 'thin', borderColor: '#E5D5B5' };
const heading = { fontWeight: 'bold', textColor: '#FFF8EA', backgroundColor: '#7B0D17', alignVertical: 'center', height: 26 };

/** Saves an Excel file on this computer. `fields`: [heading, width, look, value of a row]. */
export async function saveExcel(rows, fields, name) {
  const columns = fields.map(([header, width, look, value]) => ({
    width,
    header: { value: header, ...heading },
    cell: (row) => ({ value: value(row) || (value(row) === 0 ? 0 : undefined), alignVertical: 'top', ...line, ...look }),
  }));
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  await writeExcelFile(rows, {
    columns,
    sheet: name,
    orientation: 'landscape',
    stickyRowsCount: 1,
    autoFilter: true,
  }).toFile(`SASA-${name.toLowerCase()}-${today()}.xlsx`);
}
