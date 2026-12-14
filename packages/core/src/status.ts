import type { OrderStatus } from './types.ts';

/** Steps shown to the customer on the confirmation screen. */
export const CUSTOMER_STEPS = ['received', 'preparing', 'ready', 'picked_up'] as const;

/** Columns on the staff board. */
export const BOARD_STATUSES = ['received', 'preparing', 'ready'] as const;

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  received: 'preparing',
  preparing: 'ready',
  ready: 'picked_up',
};

export const PREVIOUS_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  preparing: 'received',
  ready: 'preparing',
};

/**
 * Transitions staff may make. `pending_payment → received` is reserved for the
 * payment webhook. Staff can step forward, undo one step, or cancel before Ready.
 * Mirrors the `orders_validate_status` trigger in Postgres.
 */
export function canStaffTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (NEXT_STATUS[from] === to) return true;
  if (PREVIOUS_STATUS[from] === to) return true;
  if (to === 'cancelled') return from === 'received' || from === 'preparing';
  return false;
}

export function stepIndex(status: OrderStatus): number {
  return (CUSTOMER_STEPS as readonly string[]).indexOf(status);
}
