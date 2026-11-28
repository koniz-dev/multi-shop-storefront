import { startCheckout } from '@/lib/checkout';

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return startCheckout(req, slug);
}
