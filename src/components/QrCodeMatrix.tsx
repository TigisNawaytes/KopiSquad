import {useMemo} from 'react';

interface QrCodeMatrixProps {
  value: string;
  size?: number;
  label?: string;
}

const GRID_SIZE = 25;

function isFinderCell(row: number, col: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= GRID_SIZE - 7;
  const inBottomLeft = row >= GRID_SIZE - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function getFinderValue(row: number, col: number): boolean {
  const localRow = row >= GRID_SIZE - 7 ? row - (GRID_SIZE - 7) : row;
  const localCol = col >= GRID_SIZE - 7 ? col - (GRID_SIZE - 7) : col;
  const onOuterBorder =
    localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6;
  const inCenter =
    localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4;
  return onOuterBorder || inCenter;
}

function isSeparatorCell(row: number, col: number): boolean {
  const nearTopLeft = row <= 7 && col <= 7 && (row === 7 || col === 7);
  const nearTopRight =
    row <= 7 && col >= GRID_SIZE - 8 && (row === 7 || col === GRID_SIZE - 8);
  const nearBottomLeft =
    row >= GRID_SIZE - 8 && col <= 7 && (row === GRID_SIZE - 8 || col === 7);
  return nearTopLeft || nearTopRight || nearBottomLeft;
}

function isAlignmentCell(row: number, col: number): boolean {
  return row >= 16 && row <= 20 && col >= 16 && col <= 20;
}

function getAlignmentValue(row: number, col: number): boolean {
  const dr = Math.abs(row - 18);
  const dc = Math.abs(col - 18);
  return dr === 2 || dc === 2 || (dr === 0 && dc === 0);
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * High-contrast deterministic QR matrix rendered on a pure white `#FFFFFF`
 * container with minimum 16px padding per `.agent/design.md`.
 */
export function QrCodeMatrix({value, size = 192, label}: QrCodeMatrixProps) {
  const cells = useMemo(() => {
    const rects: Array<{x: number; y: number}> = [];
    let state = hashSeed(value || 'KOPISQUAD');

    const nextBit = () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) % 2 === 0;
    };

    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        let filled = false;
        if (isFinderCell(row, col)) {
          filled = getFinderValue(row, col);
        } else if (isSeparatorCell(row, col)) {
          filled = false;
        } else if (isAlignmentCell(row, col)) {
          filled = getAlignmentValue(row, col);
        } else if (row === 6 || col === 6) {
          filled = (row + col) % 2 === 0;
        } else {
          filled = nextBit();
        }

        if (filled) {
          rects.push({x: col, y: row});
        }
      }
    }

    return rects;
  }, [value]);

  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-stone-200 bg-[#FFFFFF] p-5 shadow-xs">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
        role="img"
        aria-label={label ?? `QR Code ${value}`}
        shapeRendering="crispEdges"
        className="block"
      >
        <rect width={GRID_SIZE} height={GRID_SIZE} fill="#FFFFFF" />
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={1}
            height={1}
            fill="#1C1917"
          />
        ))}
      </svg>
    </div>
  );
}
