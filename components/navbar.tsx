import Link from 'next/link';

import MainNav from '@/components/main-nav';
import Container from '@/components/ui/container';
import NavbarActions from '@/components/navbar-actions';
import getCategories from '@/actions/get-categories';

import type { Shop } from '@/lib/shop';

const Navbar = async ({ shop }: { shop: Shop }) => {
  const categories = await getCategories(shop);
  const basePath = shop.slug ? `/s/${shop.slug}` : '';

  return (
    <div className="border-b">
      <Container>
        <div className="relative px-4 sm:px-6 lg:px-8 flex h-16 items-center">
          <Link href={basePath || '/'} className="ml-4 flex lg:ml-0 gap-x-2">
            <p className="font-bold text-xl">{shop.name}</p>
          </Link>
          <MainNav data={categories} basePath={basePath} />
          <NavbarActions />
        </div>
      </Container>
    </div>
  );
};

export default Navbar;
