const directions = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

/** Locate the next key using the visual rows, including rows wrapped on phones. */
export function nextKey(buttonRows, current, key, rtl) {
  if (!directions.has(key)) return undefined;
  const buttons = buttonRows.flat();
  const currentRect = current.getBoundingClientRect?.();
  const rows = [];
  if (currentRect?.width) {
    let top;
    for (const button of buttons) {
      const rect = button.getBoundingClientRect();
      if (top !== rect.top) {
        rows.push([]);
        top = rect.top;
      }
      rows.at(-1).push(button);
    }
  } else {
    rows.push(...buttonRows);
  }
  const rowIndex = rows.findIndex((row) => row.includes(current));
  if (rowIndex < 0) return undefined;
  const row = rows[rowIndex];
  const index = row.indexOf(current);
  if (key === 'Home') return row[0];
  if (key === 'End') return row.at(-1);
  if (key === 'ArrowLeft') return row[index + (rtl ? 1 : -1)] || current;
  if (key === 'ArrowRight') return row[index + (rtl ? -1 : 1)] || current;
  const nextRow = rows[rowIndex + (key === 'ArrowUp' ? -1 : 1)];
  if (!nextRow) return current;
  if (!currentRect?.width) return nextRow[Math.min(index, nextRow.length - 1)];
  const center = currentRect.left + currentRect.width / 2;
  let nearest = current;
  let distance = Infinity;
  for (const button of nextRow) {
    const rect = button.getBoundingClientRect();
    const difference = Math.abs(center - rect.left - rect.width / 2);
    if (difference < distance) {
      nearest = button;
      distance = difference;
    }
  }
  return nearest;
}
