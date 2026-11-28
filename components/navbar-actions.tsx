'use client';

import { ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import useCart, { useShopScope } from '@/hooks/use-cart';

const NavbarActions = () => {
  const router = useRouter();
  const count = useCart((state) => state.items.length);
  const { basePath, ready } = useShopScope();

  if (!ready) {
    return null;
  }

  return (
    <div className="ml-auto flex items-center gap-x-4">
      <Button
        onClick={() => router.push(`${basePath}/cart`)}
        className="flex items-center rounded-full bg-black px-4 py-2"
      >
        <ShoppingBag size={20} color="white" />
        <span className="ml-2 text-sm font-medium text-white">
          {count}
        </span>
      </Button>
    </div>
  );
};

export default NavbarActions;
