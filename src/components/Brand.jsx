import { cn } from '@/lib/utils';

export function LogoMark({ inverse = false, className }) {
  return <img src="/nyaysetu-mark.svg" alt="" aria-hidden="true" width="32" height="32"
    className={cn('h-8 w-8 shrink-0', inverse && 'invert', className)} />;
}
export function Brand({ inverse = false, className }) {
  return <span className={cn('inline-flex shrink-0 items-center gap-2.5', className)}>
    <LogoMark inverse={inverse} /><span className="brand-wordmark">NyaySetu</span>
  </span>;
}
