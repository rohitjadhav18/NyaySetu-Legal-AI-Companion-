import { useState } from 'react';
import { cn } from '@/lib/utils';

export function LawyerAvatar({ lawyer, className }) {
  const [failed, setFailed] = useState(false);
  const initials = lawyer.name.replace(/^(Adv\.?|Justice)\s+/i, '').split(/\s+/).slice(0, 2).map((part) => part[0]).join('');
  const image = lawyer.imageUrl && !lawyer.imageUrl.includes('dicebear.com') && !failed;
  return image ? <img src={lawyer.imageUrl} alt="" className={cn('rounded-full object-cover grayscale', className)} onError={() => setFailed(true)} /> :
    <div aria-hidden="true" className={cn('flex items-center justify-center rounded-full border bg-neutral-100 font-semibold text-neutral-700', className)}>{initials}</div>;
}
