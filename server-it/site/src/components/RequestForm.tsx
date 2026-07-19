import { Button, Form, Input, Label, TextField } from '@heroui/react';
import { Mail, Phone, Send } from 'lucide-react';

export default function RequestForm() {
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault();
        alert('Запрос отправлен!');
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <TextField name="name" isRequired>
          <Label>Имя</Label>
          <Input placeholder="Иван Иванов" variant="secondary" />
        </TextField>
        <TextField name="company">
          <Label>Компания</Label>
          <Input placeholder="ООО «Название»" variant="secondary" />
        </TextField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <TextField name="email" type="email" isRequired>
          <Label>Email</Label>
          <Input placeholder="email@company.ru" variant="secondary" />
        </TextField>
        <TextField name="phone" type="tel" isRequired>
          <Label>Телефон</Label>
          <Input placeholder="+7 (___) ___-__-__" variant="secondary" />
        </TextField>
      </div>

      <TextField name="message" isRequired>
        <Label>Какое оборудование вас интересует?</Label>
        <textarea
          name="message"
          rows={5}
          required
          className="w-full resize-y border-2 border-stone-200 bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-stone-900 transition-all"
          placeholder="Опишите необходимое оборудование, укажите модели или парт-номера..."
        />
      </TextField>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-accent text-white font-bold text-sm hover:bg-red-700 transition-colors"
      >
        <Send className="size-4" />
        Отправить запрос
      </button>

      <p className="text-xs text-muted text-center">
        Нажимая кнопку, вы соглашаетесь с обработкой персональных данных
      </p>

      <div className="p-6 border-2 border-stone-900">
        <h3 className="font-bold text-foreground mb-3">Или свяжитесь с нами напрямую</h3>
        <div className="space-y-3 text-sm">
          <p className="flex items-center gap-2.5 text-muted">
            <Phone className="size-4 text-accent" />
            <a href="tel:+74991123444" className="hover:text-accent transition-colors font-semibold">+7 (499) 11-23-444</a>
          </p>
          <p className="flex items-center gap-2.5 text-muted">
            <Mail className="size-4 text-accent" />
            <a href="mailto:it@server-it.ru" className="hover:text-accent transition-colors">it@server-it.ru</a>
          </p>
        </div>
      </div>
    </Form>
  );
}
