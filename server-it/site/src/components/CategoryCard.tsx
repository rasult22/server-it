import CategoryIcon from './CategoryIcon';
import { ChevronRight } from 'lucide-react';

interface Props {
  name: string;
  slug: string;
  productCount?: number;
}

export default function CategoryCard({ name, slug, productCount }: Props) {
  return (
    <a href={`/catalog/${slug}`} className="group">
      <div className="flex items-center gap-4 p-5 bg-surface border border-stone-200 hover:border-stone-900 transition-colors">
        <div className="size-11 flex items-center justify-center shrink-0 text-accent">
          <CategoryIcon name={name} size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold text-foreground group-hover:text-accent transition-colors truncate">{name}</div>
          {productCount != null && productCount > 0 && (
            <div className="text-xs text-muted mt-0.5">{productCount.toLocaleString('ru-RU')} товаров</div>
          )}
        </div>
        <ChevronRight className="size-4 text-muted shrink-0 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
      </div>
    </a>
  );
}
