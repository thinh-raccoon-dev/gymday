import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: 'default' | 'emerald' | 'gold' | 'danger';
}

const TONE_CLASSES: Record<NonNullable<SectionCardProps['tone']>, string> = {
  default:
    'bg-white dark:bg-[#121E19] border-[#DFE7E2] dark:border-[#21352D]',
  emerald:
    'bg-[#EEF7F3] dark:bg-[#10261E] border-[#C5E2D4] dark:border-[#1E4738]',
  gold:
    'bg-[#FEF9EA] dark:bg-[#231D10] border-[#F0D58C] dark:border-[#4A3B18]',
  danger:
    'bg-[#FEF2F2] dark:bg-[#2A1315] border-[#FECACA] dark:border-[#5C2024]',
};

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  tone = 'default',
}: SectionCardProps) {
  return (
    <section
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${TONE_CLASSES[tone]} ${className}`}
    >
      {(title || subtitle || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#14221C] dark:text-[#ECF3EF]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-sm text-[#51635B] dark:text-[#94AAA0]">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
