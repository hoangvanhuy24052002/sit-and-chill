import { computeTaxes, type TaxLine } from './tax.ts';
import type { ItemOption, LocalizedText, MenuItem, TaxConfig } from './types.ts';

export const MAX_LINE_QUANTITY = 20;

export interface SelectionInput {
  optionId: string;
  choiceIds: string[];
}

export interface LineInput {
  itemId: string;
  quantity: number;
  selections: SelectionInput[];
  note?: string | undefined;
}

export interface PricedSelection {
  optionId: string;
  optionCode: string;
  optionName: LocalizedText;
  choiceId: string;
  choiceCode: string;
  choiceName: LocalizedText;
  priceDeltaCents: number;
}

export interface PricedLine {
  itemId: string;
  item: MenuItem;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  taxCategoryCode: string;
  selections: PricedSelection[];
  note?: string | undefined;
}

export type LineErrorCode =
  | 'ITEM_NOT_FOUND'
  | 'ITEM_UNAVAILABLE'
  | 'ITEM_SOLD_OUT'
  | 'INVALID_QUANTITY'
  | 'UNKNOWN_OPTION'
  | 'UNKNOWN_CHOICE'
  | 'CHOICE_UNAVAILABLE'
  | 'TOO_FEW_CHOICES'
  | 'TOO_MANY_CHOICES';

export interface LineError {
  lineIndex: number;
  code: LineErrorCode;
  itemId: string;
  optionId?: string;
  choiceId?: string;
}

export interface OrderTotals {
  subtotalCents: number;
  taxes: TaxLine[];
  taxCents: number;
  totalCents: number;
}

export type PriceResult =
  | { ok: true; lines: PricedLine[]; totals: OrderTotals }
  | { ok: false; errors: LineError[] };

/** Option codes with special meaning for the menu. */
export const OPTION_CODES = { size: 'size', temperature: 'temperature', ice: 'ice', toppings: 'toppings' } as const;

/**
 * Options that do not apply to the current selection. Ice only applies to iced
 * drinks, so it is skipped when Temperature is Hot (hidden in the UI, ignored here).
 */
export function inactiveOptionIds(item: MenuItem, selections: SelectionInput[]): Set<string> {
  const inactive = new Set<string>();
  const temperature = item.options.find((o) => o.code === OPTION_CODES.temperature);
  const ice = item.options.find((o) => o.code === OPTION_CODES.ice);
  if (!temperature || !ice) return inactive;
  const chosen = selections.find((s) => s.optionId === temperature.id)?.choiceIds;
  const ids = chosen ?? temperature.choices.filter((c) => c.isDefault).map((c) => c.id);
  const hot = temperature.choices.some((c) => c.code === 'hot' && ids.includes(c.id));
  if (hot) inactive.add(ice.id);
  return inactive;
}

/** Whether an option should be shown/charged for the current selection. */
export function isOptionActive(item: MenuItem, selections: SelectionInput[], option: ItemOption): boolean {
  return !inactiveOptionIds(item, selections).has(option.id);
}

/**
 * Resolves the selected choices for one option, applying defaults when the
 * customer did not touch the option, and validates min/max constraints.
 */
function resolveOption(
  option: ItemOption,
  chosenIds: string[] | undefined,
  push: (e: Omit<LineError, 'lineIndex' | 'itemId'>) => void,
): PricedSelection[] {
  const ids = chosenIds === undefined
    ? option.choices.filter((c) => c.isDefault && c.isAvailable).map((c) => c.id)
    : [...new Set(chosenIds)];

  const resolved: PricedSelection[] = [];
  for (const id of ids) {
    const choice = option.choices.find((c) => c.id === id);
    if (!choice) {
      push({ code: 'UNKNOWN_CHOICE', optionId: option.id, choiceId: id });
      continue;
    }
    if (!choice.isAvailable) {
      push({ code: 'CHOICE_UNAVAILABLE', optionId: option.id, choiceId: id });
      continue;
    }
    resolved.push({
      optionId: option.id,
      optionCode: option.code,
      optionName: option.name,
      choiceId: choice.id,
      choiceCode: choice.code,
      choiceName: choice.name,
      priceDeltaCents: choice.priceDeltaCents,
    });
  }

  const max = option.selectionType === 'single' ? 1 : option.maxSelect;
  const min = option.isRequired ? Math.max(1, option.minSelect) : option.minSelect;
  if (resolved.length > max) push({ code: 'TOO_MANY_CHOICES', optionId: option.id });
  if (resolved.length < min) push({ code: 'TOO_FEW_CHOICES', optionId: option.id });
  return resolved;
}

/** Prices a single cart line against the authoritative menu item. */
export function priceLine(
  item: MenuItem | undefined,
  input: LineInput,
  lineIndex = 0,
): { line?: PricedLine; errors: LineError[] } {
  const errors: LineError[] = [];
  const push = (e: Omit<LineError, 'lineIndex' | 'itemId'>) =>
    errors.push({ ...e, lineIndex, itemId: input.itemId });

  if (!item) return { errors: [{ code: 'ITEM_NOT_FOUND', lineIndex, itemId: input.itemId }] };
  if (!item.isVisible) push({ code: 'ITEM_UNAVAILABLE' });
  if (item.isSoldOut) push({ code: 'ITEM_SOLD_OUT' });
  if (
    !Number.isInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > MAX_LINE_QUANTITY
  ) {
    push({ code: 'INVALID_QUANTITY' });
  }

  const byOption = new Map<string, string[]>();
  for (const sel of input.selections) {
    if (!item.options.some((o) => o.id === sel.optionId)) {
      push({ code: 'UNKNOWN_OPTION', optionId: sel.optionId });
      continue;
    }
    byOption.set(sel.optionId, [...(byOption.get(sel.optionId) ?? []), ...sel.choiceIds]);
  }

  const inactive = inactiveOptionIds(item, input.selections);
  const selections = [...item.options]
    .filter((option) => !inactive.has(option.id))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .flatMap((option) => resolveOption(option, byOption.get(option.id), push));

  if (errors.length > 0) return { errors };

  const unitPriceCents =
    item.priceRegularCents + selections.reduce((sum, s) => sum + s.priceDeltaCents, 0);
  return {
    errors,
    line: {
      itemId: item.id,
      item,
      quantity: input.quantity,
      unitPriceCents: Math.max(0, unitPriceCents),
      lineTotalCents: Math.max(0, unitPriceCents) * input.quantity,
      taxCategoryCode: item.taxCategoryCode,
      selections,
      note: input.note,
    },
  };
}

export function computeTotals(
  lines: Pick<PricedLine, 'lineTotalCents' | 'taxCategoryCode'>[],
  taxConfig: TaxConfig,
): OrderTotals {
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const taxes = computeTaxes(
    lines.map((l) => ({ amountCents: l.lineTotalCents, taxCategoryCode: l.taxCategoryCode })),
    taxConfig,
  );
  const taxCents = taxes.reduce((sum, t) => sum + t.amountCents, 0);
  return { subtotalCents, taxes, taxCents, totalCents: subtotalCents + taxCents };
}

/**
 * Prices a whole cart. This is the ONLY function that decides what a customer pays,
 * and it must run on the server against menu data loaded from the database.
 */
export function priceCart(
  menuItems: MenuItem[],
  inputs: LineInput[],
  taxConfig: TaxConfig,
): PriceResult {
  const index = new Map(menuItems.map((i) => [i.id, i]));
  const lines: PricedLine[] = [];
  const errors: LineError[] = [];
  inputs.forEach((input, i) => {
    const result = priceLine(index.get(input.itemId), input, i);
    errors.push(...result.errors);
    if (result.line) lines.push(result.line);
  });
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, lines, totals: computeTotals(lines, taxConfig) };
}

/** Regular price plus the default choices: the "from" price on menu cards. */
export function startingPrice(item: MenuItem): number {
  const result = priceLine(item, { itemId: item.id, quantity: 1, selections: [] });
  return result.line?.unitPriceCents ?? item.priceRegularCents;
}
