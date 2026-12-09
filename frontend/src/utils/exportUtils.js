/**
 * Multi-Format Export Utilities: CSV, Excel (.xlsx format data), and Print-to-PDF
 */

export function exportToCSV(filename, headers, rows) {
  if (!rows || !rows.length) {
    alert('No data available to export.');
    return;
  }

  const exportCols = headers.filter(h => h && h.key !== 'select' && h.key !== 'actions');
  const getHeaderLabel = (h) => (typeof h.label === 'string' ? h.label : h.key);

  const csvRows = [];
  // Header row
  csvRows.push(exportCols.map(h => `"${getHeaderLabel(h).replace(/"/g, '""')}"`).join(','));

  // Data rows
  for (const row of rows) {
    const values = exportCols.map(h => {
      const val = row[h.key] !== undefined && row[h.key] !== null ? row[h.key] : '';
      return `"${String(val).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\r\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(filename, headers, rows) {
  // Generates XML-based Excel (.xls/.xlsx compatible spreadsheet format)
  if (!rows || !rows.length) {
    alert('No data available to export.');
    return;
  }

  const exportCols = headers.filter(h => h && h.key !== 'select' && h.key !== 'actions');
  const getHeaderLabel = (h) => (typeof h.label === 'string' ? h.label : h.key);

  let table = '<table border="1"><thead><tr>';
  exportCols.forEach(h => {
    table += `<th style="background-color:#0284c7;color:#ffffff;font-weight:bold;">${getHeaderLabel(h)}</th>`;
  });
  table += '</tr></thead><tbody>';

  rows.forEach(r => {
    table += '<tr>';
    exportCols.forEach(h => {
      const val = r[h.key] !== undefined && r[h.key] !== null ? r[h.key] : '';
      table += `<td>${val}</td>`;
    });
    table += '</tr>';
  });
  table += '</tbody></table>';

  const blob = new Blob([table], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printPDFReport(title, headers, rows, summaryMetrics = null) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Pop-up blocked. Please allow pop-ups to print PDF reports.');
    return;
  }

  let summaryHtml = '';
  if (summaryMetrics) {
    summaryHtml = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding:12px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        ${Object.entries(summaryMetrics).map(([k, v]) => `
          <div style="flex:1;min-width:140px;padding:6px 8px;">
            <div style="font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;">${k.replace(/_/g, ' ')}</div>
            <div style="font-size:16px;font-weight:bold;color:#0f172a;margin-top:2px;">${v}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  let rowsHtml = '';
  rows.forEach((r, idx) => {
    rowsHtml += `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">`;
    headers.forEach(h => {
      const val = r[h.key] !== undefined && r[h.key] !== null ? r[h.key] : '';
      rowsHtml += `<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;font-size:11px;font-family:monospace;">${val}</td>`;
    });
    rowsHtml += '</tr>';
  });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @page { size: landscape; margin: 12mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 16px; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .header-box { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 16px; }
          .company-name { font-size: 15px; font-weight: 800; color: #0f172a; letter-spacing: 0.5px; }
          .system-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
          h1 { font-size: 17px; margin: 0; color: #0284c7; font-weight: 700; }
          .meta { font-size: 11px; color: #64748b; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; text-align: left; }
          thead { display: table-header-group; }
          tr { page-break-inside: avoid; }
          th { background: #0f172a !important; color: #ffffff !important; font-size: 10px; text-transform: uppercase; padding: 7px 10px; letter-spacing: 0.5px; }
        </style>
      </head>
      <body>
        <div class="header-box">
          <div>
            <div class="company-name">SARAVANAN ELECTRICALS AND ENGINEERING PVT. LTD</div>
            <div class="system-sub">Material Consumption & Wastage Management System</div>
          </div>
          <div style="text-align:right;">
            <h1>${title}</h1>
            <div class="meta">Generated: ${new Date().toLocaleString()} &bull; Google Sheets Master Ledger</div>
          </div>
        </div>

        ${summaryHtml}

        <table>
          <thead>
            <tr>${headers.map(h => `<th>${h.label || h.key}</th>`).join('')}</tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
