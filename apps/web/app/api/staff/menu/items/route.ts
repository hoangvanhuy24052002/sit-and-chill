import { menuItemCreateSchema } from '@sitchill/core';
import { requireStaff } from '@/lib/api/auth';
import { handler, ok, parseBody } from '@/lib/api/http';
import { createMenuItem } from '@/lib/api/staffMenu';

export const POST = handler(async (req: Request) => {
  await requireStaff(req);
  const body = await parseBody(req, menuItemCreateSchema);
  return ok(await createMenuItem(body), { status: 201 });
});
