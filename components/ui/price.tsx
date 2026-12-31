import { useFormatter } from 'next-intl';

export default function Price({ value, className }: { value: number; className?: string }) {
  const format = useFormatter();
  return <span className={className}>{format.number(value, 'price')}</span>;
}
