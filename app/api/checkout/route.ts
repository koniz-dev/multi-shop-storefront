import { getCheckoutStatus, startCheckout } from '@/lib/checkout';

export function GET(req: Request) {
  return getCheckoutStatus(req);
}

export async function POST(req: Request) {
  return startCheckout(req);
}
