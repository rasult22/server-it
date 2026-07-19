interface Props {
  title: string;
  slug: string;
  manufacturer: string;
  mainImage: string;
  inStock: boolean;
  articul: string;
}

export default function ProductCard({ title, slug, manufacturer, mainImage, inStock, articul }: Props) {
  return (
    <a href={`/product/${slug}`} className="group">
      <div className="h-full border border-stone-200 hover:border-stone-900 transition-colors bg-surface">
        <div className="aspect-square bg-stone-50 flex items-center justify-center p-4 overflow-hidden">
          <img
            src={mainImage}
            alt={title}
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-accent bg-red-50 px-2 py-0.5">{manufacturer}</span>
            {inStock && <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5">В наличии</span>}
          </div>
          <div className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-accent transition-colors">{title}</div>
          <div className="text-xs text-muted mt-1">Арт. {articul}</div>
        </div>
        <div className="px-4 pb-4 flex items-center justify-between">
          <span className="text-xs text-muted">Цена по запросу</span>
          <span className="text-xs text-accent font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Подробнее →</span>
        </div>
      </div>
    </a>
  );
}
