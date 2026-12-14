import { handler, ok } from '@/lib/api/http';
import { pickupSlots } from '@/lib/orders/service';

export const GET = handler(async () => ok(await pickupSlots()));
