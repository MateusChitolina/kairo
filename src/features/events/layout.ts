import { compareOccurrences, Occurrence } from '@/features/events/expand';

export type WeekItem<T extends Occurrence = Occurrence> = {
  occurrence: T;
  startCol: number;
  endCol: number;
  lane: number;
  // Barra de vários dias que vem da semana anterior ou continua na próxima.
  continuesBefore: boolean;
  continuesAfter: boolean;
  isBlock: boolean;
};

export type WeekLayout<T extends Occurrence = Occurrence> = {
  items: WeekItem<T>[];
  hiddenPerDay: number[];
};

// Distribui as ocorrências de uma semana em faixas (como o Google Agenda): dia
// inteiro e vários dias viram barras que atravessam as colunas, os de horário
// ocupam só a coluna do dia. Cada item fica na primeira faixa livre.
export function layoutWeek<T extends Occurrence>(days: string[], occurrences: T[]): WeekItem<T>[] {
  const first = days[0];
  const last = days[days.length - 1];
  const columnOf = (day: string) => days.indexOf(day);
  const visible = occurrences
    .filter((item) => item.startDate <= last && item.endDate >= first)
    .sort(compareOccurrences);

  const occupied: boolean[][] = days.map(() => []);
  const items: WeekItem<T>[] = [];

  for (const occurrence of visible) {
    const isBlock = occurrence.allDay || occurrence.endDate > occurrence.startDate;
    const startCol = occurrence.startDate < first ? 0 : columnOf(occurrence.startDate);
    const endCol = occurrence.endDate > last ? days.length - 1 : columnOf(occurrence.endDate);
    let lane = 0;
    while (occupiedInRange(occupied, startCol, endCol, lane)) lane++;
    for (let col = startCol; col <= endCol; col++) occupied[col][lane] = true;
    items.push({
      occurrence,
      startCol,
      endCol,
      lane,
      continuesBefore: occurrence.startDate < first,
      continuesAfter: occurrence.endDate > last,
      isBlock,
    });
  }
  return items;
}

function occupiedInRange(occupied: boolean[][], from: number, to: number, lane: number): boolean {
  for (let col = from; col <= to; col++) if (occupied[col][lane]) return true;
  return false;
}

// Quantas faixas cabem por célula decide o que aparece; quando um dia tem mais
// itens do que cabem, a última faixa vira o "+N".
export function fitWeek<T extends Occurrence>(
  items: WeekItem<T>[],
  columns: number,
  maxLanes: number,
): WeekLayout<T> {
  const totals = Array.from({ length: columns }, (_, col) =>
    items.filter((item) => item.startCol <= col && item.endCol >= col),
  );
  const limit = totals.map((list) =>
    list.length <= maxLanes ? maxLanes : Math.max(0, maxLanes - 1),
  );
  const visible = items.filter((item) => {
    for (let col = item.startCol; col <= item.endCol; col++) {
      if (item.lane >= limit[col]) return false;
    }
    return true;
  });
  const hiddenPerDay = totals.map((list) => list.filter((item) => !visible.includes(item)).length);
  return { items: visible, hiddenPerDay };
}
