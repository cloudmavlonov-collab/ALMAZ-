import { useState, type FormEvent } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { trpc } from "@/providers/trpc";
import { cn } from "@/lib/utils";

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            size,
            i <= Math.round(value) ? "fill-gold text-gold" : "fill-transparent text-line",
          )}
        />
      ))}
    </span>
  );
}

export function Reviews() {
  const { t, lang } = useShop();
  const utils = trpc.useUtils();
  const [limit, setLimit] = useState(20);
  const listQuery = trpc.shop.listReviews.useQuery({ limit }, { retry: 1, placeholderData: (prev) => prev });
  const createMutation = trpc.shop.createReview.useMutation();

  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const total = listQuery.data?.total ?? 0;
  const average = listQuery.data?.average ?? 0;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    if (author.trim().length < 2) {
      setError(t.reviews.errorName);
      return;
    }
    if (text.trim().length < 6) {
      setError(t.reviews.errorText);
      return;
    }
    setError("");
    try {
      await createMutation.mutateAsync({
        author: author.trim(),
        rating,
        text: text.trim(),
        tag: "ALMAZ FF SHOP",
      });
      await utils.shop.listReviews.invalidate();
      setAuthor("");
      setText("");
      setRating(5);
      setSuccess(true);
    } catch {
      setError(t.reviews.errorSend);
    }
  };

  return (
    <section id="reviews" className="scroll-mt-24 bg-obsidian py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display-tight text-4xl font-bold text-paper sm:text-5xl">
              {t.reviews.title}
            </h2>
            <p className="mt-3 max-w-xl text-base text-ash">{t.reviews.subtitle}</p>
          </div>
          <div className="flex items-center gap-3 border border-line bg-coal px-4 py-3">
            <span className="font-display text-3xl font-bold text-gold">{total ? average.toFixed(1) : "—"}</span>
            <div>
              <Stars value={average} />
              <p className="mt-0.5 text-xs text-ash">
                {t.reviews.outOf} · {total} {t.reviews.basedOn}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {listQuery.isLoading ? (
              [0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse border border-line bg-coal p-6">
                  <div className="h-4 w-32 bg-iron" />
                  <div className="mt-4 h-3 w-full bg-iron" />
                  <div className="mt-2 h-3 w-2/3 bg-iron" />
                </div>
              ))
            ) : listQuery.isError ? (
              <div className="border border-line bg-coal p-6 text-sm text-ash">
                <p>{t.reviews.errorSend}</p>
                <button
                  type="button"
                  onClick={() => listQuery.refetch()}
                  className="mt-4 min-h-11 cursor-pointer border border-line bg-iron px-4 text-sm font-semibold text-paper hover:border-crimson"
                >
                  {t.common.back}
                </button>
              </div>
            ) : (
              listQuery.data?.items.map((review) => (
                <article key={review.id} className="border border-line bg-coal p-5 transition-colors hover:border-ash/40 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="chamfer-sm flex h-10 w-10 items-center justify-center bg-iron font-display text-lg font-bold uppercase text-gold">
                        {review.author.slice(0, 2)}
                      </span>
                      <div>
                        <p className="font-semibold text-paper">{review.author}</p>
                        {review.tag && (
                          <p className="font-mono text-xs text-ash">{review.tag}</p>
                        )}
                      </div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-paper/90 sm:text-base">
                    {review.text}
                  </p>
                  <p className="mt-3 font-mono text-[11px] text-ash/80">
                    {new Date(review.createdAt).toLocaleDateString(lang === "tg" ? "tg-TJ" : "ru-RU")}
                  </p>
                </article>
              ))
            )}
            {listQuery.data && listQuery.data.items.length < total && limit < 2000 && (
              <button
                type="button"
                onClick={() => setLimit((n) => Math.min(2000, n + 20))}
                className="min-h-12 w-full cursor-pointer border border-line bg-coal text-sm font-semibold text-paper hover:border-crimson"
              >
                {lang === "tg" ? "Боз нишон диҳед" : "Показать ещё"}
              </button>
            )}
          </div>

          <div className="lg:col-span-4">
            <form onSubmit={onSubmit} noValidate className="border border-line bg-coal p-6 lg:sticky lg:top-28">
              <div className="flex items-center gap-2 text-paper">
                <MessageSquarePlus className="h-5 w-5 text-gold" />
                <h3 className="font-display text-xl font-bold uppercase">{t.reviews.formTitle}</h3>
              </div>

              <div className="mt-5">
                <label htmlFor="review-author" className="block text-xs font-semibold text-ash">
                  {t.reviews.name}
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={60}
                  placeholder={t.reviews.namePlaceholder}
                  className="mt-2 min-h-12 w-full border border-line bg-obsidian px-3.5 text-sm text-paper placeholder:text-ash/50 focus:border-crimson focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-ash">{t.reviews.rating}</p>
                <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label={t.reviews.rating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star}`}
                      onClick={() => setRating(star)}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center border border-transparent transition-colors hover:bg-iron"
                    >
                      <Star
                        className={cn(
                          "h-6 w-6",
                          star <= rating ? "fill-gold text-gold" : "text-line",
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="review-text" className="block text-xs font-semibold text-ash">
                  {t.reviews.text}
                </label>
                <textarea
                  id="review-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder={t.reviews.textPlaceholder}
                  className="mt-2 w-full resize-y border border-line bg-obsidian p-3.5 text-sm text-paper placeholder:text-ash/50 focus:border-crimson focus:outline-none"
                />
              </div>

              {error && <p className="mt-3 text-xs text-ember" role="alert">{error}</p>}
              {success && <p className="mt-3 text-xs font-medium text-gold" role="status">{t.reviews.success}</p>}

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="chamfer-sm mt-5 min-h-12 w-full cursor-pointer bg-crimson px-4 text-sm font-semibold text-paper transition-colors hover:bg-crimson-dark disabled:cursor-wait disabled:opacity-60"
              >
                {createMutation.isPending ? t.reviews.submitting : t.reviews.submit}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
