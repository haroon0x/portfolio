import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Search } from 'lucide-react';
import { cn } from './cn';

interface SearchFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'className'> {
  label: string;
  className?: string;
  inputClassName?: string;
}

const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  ({ label, className, inputClassName, ...rest }, ref) => (
    <label className={cn('relative block', className)}>
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      <input
        ref={ref}
        type="search"
        className={cn(
          'min-h-12 w-full rounded-control border border-border-strong bg-surface py-3 pl-11 pr-4 text-sm text-text-primary',
          'transition-colors placeholder:text-text-muted hover:border-border-strong focus:border-accent focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2',
          inputClassName,
        )}
        {...rest}
      />
    </label>
  ),
);

SearchField.displayName = 'SearchField';

export default SearchField;
