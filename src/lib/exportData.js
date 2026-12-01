import * as XLSX from 'xlsx';

export function exportToExcel({ mutualFunds, assets, banks, goals }) {
  const wb = XLSX.utils.book_new();
  const addSheet = (rows, name) => {
    const clean = rows.map(({ id, user_id, ...rest }) => rest);
    const ws = XLSX.utils.json_to_sheet(clean.length ? clean : [{ Info: 'No records' }]);
    XLSX.utils.book_append_sheet(wb, ws, name);
  };

  addSheet(mutualFunds, 'Mutual_Funds');
  addSheet(assets, 'Assets');
  addSheet(banks, 'Bank_Accounts');
  addSheet(goals, 'Goals');

  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `KhataKagaz_Backup_${date}.xlsx`);
}

export function exportSummaryCSV({ mutualFunds, assets, banks }) {
  const rows = [
    ...mutualFunds.map((m) => ({
      Type: `Mutual Fund (${m.fund_type})`,
      Name: m.fund_name,
      Invested: m.invested_amount,
      Current_Value: m.current_value,
    })),
    ...assets.map((a) => ({
      Type: a.category.toUpperCase(),
      Name: a.name,
      Invested: a.invested_amount,
      Current_Value: a.current_value,
    })),
    ...banks.map((b) => ({
      Type: 'BANK',
      Name: `${b.bank_name} ${b.account_label || ''}`.trim(),
      Invested: b.balance,
      Current_Value: b.balance,
    })),
  ];

  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `KhataKagaz_Summary_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
}