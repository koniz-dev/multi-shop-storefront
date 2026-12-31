import { readCheckout, startCheckout } from '@/lib/checkout';

export function GET(req: Request) {
  return readCheckout(req);
}

export async function POST(req: Request) {
  return startCheckout(req);
}
