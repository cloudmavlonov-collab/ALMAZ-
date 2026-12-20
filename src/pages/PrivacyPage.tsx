import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Brand";
import { useShop } from "@/context/ShopContext";

const TEXT = {
  ru: {
    title: "Политика конфиденциальности",
    back: "На сайт магазина",
    updated: "Обновлено: 20 декабря 2026",
    sections: [
      {
        h: "Какие данные мы собираем",
        p: "При входе через Google мы получаем ваше имя, адрес электронной почты и фото профиля. Пароль от Google-аккаунта нам не передаётся. При оформлении заказа мы сохраняем Player ID, контакт для связи (Telegram или телефон), выбранный способ оплаты и состав заказа.",
      },
      {
        h: "Зачем нужны эти данные",
        p: "Данные нужны только для того, чтобы вы могли войти, оформить заказ, получить пополнение на свой Player ID и чтобы менеджер мог связаться с вами по заказу.",
      },
      {
        h: "Передача третьим лицам",
        p: "Мы не продаём и не передаём ваши данные рекламным сетям. Данные хранятся в базе магазина и доступны только владельцу магазина.",
      },
      {
        h: "Файлы cookie",
        p: "После входа через Google сайт сохраняет защищённый cookie сессии, чтобы вы оставались в аккаунте. Выйти можно в любой момент кнопкой в шапке сайта.",
      },
      {
        h: "Удаление данных",
        p: "Чтобы удалить данные об аккаунте или заказах, напишите нам через контакты поддержки на сайте, и мы удалим их.",
      },
    ],
  },
  tg: {
    title: "Сиёсати махфият",
    back: "Ба сайти мағоза",
    updated: "Навсозӣ: 20 декабри 2026",
    sections: [
      {
        h: "Кадом маълумотро ҷамъ мекунем",
        p: "Ҳангоми воридшавӣ тавассути Google мо номи шумо, суроғаи email ва акси профилро мегирем. Рамзи ҳисоби Google ба мо дода намешавад. Ҳангоми додани фармоиш Player ID, тамос (Telegram ё телефон), усули пардохт ва таркиби фармоишро нигоҳ медорем.",
      },
      {
        h: "Барои чӣ ин маълумот лозим аст",
        p: "Маълумот танҳо барои он аст, ки шумо ворид шавед, фармоиш диҳед, пуркуниро ба Player ID-и худ гиред ва менеҷер дар бораи фармоиш бо шумо тамос гирад.",
      },
      {
        h: "Ба шахсони сеюм додан",
        p: "Мо маълумоти шуморо намефурӯшем ва ба шабакаҳои реклама намедиҳем. Маълумот дар базаи мағоза нигоҳ дошта мешавад ва танҳо барои соҳиби мағоза дастрас аст.",
      },
      {
        h: "Файлҳои cookie",
        p: "Пас аз воридшавӣ тавассути Google сайт cookie-и муҳофизатшудаи ҷаласаро нигоҳ медорад, то шумо дар ҳисоб монед. Шумо метавонед дар ҳар вақт бо тугмаи сарлавҳа бароед.",
      },
      {
        h: "Нест кардани маълумот",
        p: "Барои нест кардани маълумоти ҳисоб ё фармоишҳо тавассути тамосҳои дастгирии сайт нависед, ва мо онҳоро нест мекунем.",
      },
    ],
  },
} as const;

export function PrivacyPage() {
  const { lang } = useShop();
  const c = TEXT[lang];
  return (
    <div className="min-h-dvh bg-obsidian text-paper">
      <header className="border-b border-line bg-coal">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/" aria-label="ALMAZ FF SHOP">
            <Logo />
          </Link>
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 border border-line px-4 text-sm font-semibold text-paper hover:border-ash"
          >
            <ArrowLeft className="h-4 w-4" />
            {c.back}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-4xl font-bold uppercase leading-tight text-paper sm:text-5xl">
          {c.title}
        </h1>
        <p className="mt-2 font-mono text-xs text-ash">{c.updated}</p>
        <div className="mt-8 space-y-7">
          {c.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-xl font-bold uppercase text-gold">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/90 sm:text-base">{s.p}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
