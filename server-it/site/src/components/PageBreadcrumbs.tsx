import { Breadcrumbs } from '@heroui/react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  items: BreadcrumbItem[];
}

export default function PageBreadcrumbs({ items }: Props) {
  return (
    <Breadcrumbs>
      {items.map((item, i) => (
        <Breadcrumbs.Item key={i} href={item.href}>
          {item.label}
        </Breadcrumbs.Item>
      ))}
    </Breadcrumbs>
  );
}
