import { startCheckout } from '@/lib/checkout';

export async function POST(req: Request) {
  return startCheckout(req);
}
