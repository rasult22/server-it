import { Tabs } from '@heroui/react';

interface Props {
  description: string;
  specs: Record<string, string>;
}

export default function ProductTabs({ description, specs }: Props) {
  const hasSpecs = Object.keys(specs).length > 0;

  return (
    <Tabs>
      <Tabs.ListContainer>
        <Tabs.List aria-label="Информация о товаре">
          <Tabs.Tab id="description">
            Описание
            <Tabs.Indicator />
          </Tabs.Tab>
          {hasSpecs && (
            <Tabs.Tab id="specs">
              <Tabs.Separator />
              Характеристики
              <Tabs.Indicator />
            </Tabs.Tab>
          )}
        </Tabs.List>
      </Tabs.ListContainer>
      <Tabs.Panel id="description" className="pt-4">
        <p className="text-sm text-muted leading-relaxed">{description}</p>
      </Tabs.Panel>
      {hasSpecs && (
        <Tabs.Panel id="specs" className="pt-4">
          <div className="overflow-hidden border-2 border-stone-900">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(specs).map(([key, value], i) => (
                  <tr key={key} className={i % 2 === 0 ? 'bg-surface' : 'bg-stone-50'}>
                    <td className="px-4 py-3 font-semibold text-foreground w-1/3 border-r border-stone-200">{key}</td>
                    <td className="px-4 py-3 text-muted">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tabs.Panel>
      )}
    </Tabs>
  );
}
