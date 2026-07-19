export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-stone-900">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-[13px] text-muted">
          &copy; {year} ООО «Сервер АйТи»
        </span>
        <span className="text-[13px] text-muted">
          Москва, Каширское ш., д. 3, к. 2, стр. 9, БЦ «Сириус Парк»
        </span>
        <span className="text-[13px] text-muted">
          it@server-it.ru &middot; +7 (499) 11-23-444
        </span>
      </div>
    </footer>
  );
}
