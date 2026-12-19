export function editDistance(left: string, right: string, limit: number): number {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: right.length + 1 }, (_unused, column) => column);
  for (let row = 1; row <= left.length; row++) {
    const current = [row];
    for (let column = 1; column <= right.length; column++) {
      current.push(cellCost({ left, right, row, column }, previous, current, beforePrevious));
    }
    if (Math.min(...current) > limit) return limit + 1;
    beforePrevious = previous;
    previous = current;
  }
  return previous[right.length] ?? limit + 1;
}

type Cell = { left: string; right: string; row: number; column: number };

function cellCost(cell: Cell, previous: number[], current: number[], beforePrevious: number[]) {
  const { left, right, row, column } = cell;
  const isSame = left[row - 1] === right[column - 1];
  const best = Math.min(
    (previous[column] ?? 0) + 1,
    (current[column - 1] ?? 0) + 1,
    (previous[column - 1] ?? 0) + (isSame ? 0 : 1),
  );
  const isSwap =
    row > 1 &&
    column > 1 &&
    left[row - 1] === right[column - 2] &&
    left[row - 2] === right[column - 1];
  return isSwap ? Math.min(best, (beforePrevious[column - 2] ?? 0) + 1) : best;
}
