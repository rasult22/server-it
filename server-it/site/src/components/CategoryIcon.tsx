import {
  Server,
  HardDrive,
  Network,
  Router,
  BatteryCharging,
  Phone,
  Wrench,
  Settings,
  LayoutGrid,
  Radio,
  Cable,
  Wifi,
  Lightbulb,
  Monitor,
  Laptop,
  Archive,
  Cloud,
  Combine,
  Video,
  Camera,
  Disc,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  'Серверы': Server,
  'Системы хранения данных': HardDrive,
  'Коммутаторы': Network,
  'Маршрутизаторы': Router,
  'Источники бесперебойного питания': BatteryCharging,
  'IP телефония': Phone,
  'Комплектующие для серверов': Wrench,
  'Комплектующие для СХД': Settings,
  'Блейд системы': LayoutGrid,
  'Сетевое оборудование': Radio,
  'Сетевые карты и адаптеры': Cable,
  'Точки доступа': Wifi,
  'Трансиверы': Lightbulb,
  'Рабочие станции': Monitor,
  'Тонкие клиенты': Laptop,
  'Ленточные библиотеки': Archive,
  'Виртуализация серверов': Cloud,
  'Конвергентные системы': Combine,
  'Системы видеоконференцсвязи': Video,
  'Системы видеонаблюдения': Camera,
  'Программное обеспечение для серверов': Disc,
};

interface Props {
  name: string;
  className?: string;
  size?: number;
}

export default function CategoryIcon({ name, className = '', size = 24 }: Props) {
  const Icon = iconMap[name] || Server;
  return <Icon size={size} className={className} strokeWidth={1.5} />;
}
