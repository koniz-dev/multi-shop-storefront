import { getCheckoutStatus, startCheckout } from '@/lib/checkout';

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  return getCheckoutStatus(req, (await params).slug);
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return startCheckout(req, slug);
}
