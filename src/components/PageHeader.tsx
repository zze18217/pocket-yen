"use client";
import { usePreferences } from "@/components/PreferencesProvider";
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const { t } = usePreferences();
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-normal text-ink md:text-2xl">
          {t(title)}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
          {t(description)}
        </p>
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}
