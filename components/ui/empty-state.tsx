import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export default function EmptyState({ icon: Icon, title, text, heading: Heading = 'h2', children }: {
  icon: LucideIcon;
  title: string;
  text: string;
  heading?: 'h1' | 'h2';
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center sm:py-24">
      <Icon className="size-9 text-muted-foreground" strokeWidth={1.5} aria-hidden />
      <Heading className="mt-5 text-xl font-semibold text-balance">{title}</Heading>
      <p className="mt-2 text-muted-foreground text-pretty">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
