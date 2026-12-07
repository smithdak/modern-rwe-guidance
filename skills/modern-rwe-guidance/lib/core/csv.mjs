                            
                    
                                 
 

export function parseCsvRows(input        )             {
  const clean = input.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows             = [];
  let row           = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) {
      rows.push(row);
    }
  }

  return rows;
}

export function parseCsvObjects(input        )            {
  const matrix = parseCsvRows(input);
  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h) => h.trim());
  const rows                           = [];

  for (let i = 1; i < matrix.length; i++) {
    const rawRow = matrix[i];
    const obj                         = {};
    for (let col = 0; col < headers.length; col++) {
      const key = headers[col];
      if (key) {
        obj[key] = (rawRow[col] ?? "").trim();
      }
    }
    rows.push(obj);
  }

  return { headers, rows };
}

export function escapeCsvCell(value                                              )         {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(headers                   , rows                                        )         {
  const lines           = [headers.map((h) => escapeCsvCell(h)).join(",")];
  for (const row of rows) {
    lines.push(
      headers
        .map((h) => {
          const val = row[h];
          return escapeCsvCell(
            val === null || val === undefined ? "" : String(val),
          );
        })
        .join(","),
    );
  }
  return lines.join("\n") + "\n";
}
