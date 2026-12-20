import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import { useShop } from "@/context/ShopContext";

export function Faq() {
  const { t } = useShop();

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line bg-coal/40 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-left">
          <h2 className="font-display-tight text-4xl font-bold text-paper sm:text-5xl">
            {t.faq.title}
          </h2>
          <p className="mt-3 text-base text-ash">{t.faq.subtitle}</p>
        </div>

        <AccordionPrimitive.Root
          type="single"
          collapsible
          defaultValue="faq-0"
          className="mt-10 border-t border-line"
        >
          {t.faq.items.map((item, i) => (
            <AccordionPrimitive.Item
              key={item.q}
              value={`faq-${i}`}
              className="border-b border-line"
            >
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-colors hover:text-ember data-[state=open]:text-ember">
                  <span className="font-display text-xl font-semibold uppercase leading-snug text-paper group-hover:text-ember group-data-[state=open]:text-ember sm:text-2xl">
                    {item.q}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-coal transition-colors group-hover:border-crimson group-data-[state=open]:border-crimson group-data-[state=open]:bg-crimson">
                    <Plus className="h-5 w-5 text-paper transition-transform duration-200 group-data-[state=open]:rotate-45" />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="overflow-hidden text-sm text-ash data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down sm:text-base">
                <p className="max-w-3xl pb-6 leading-relaxed">{item.a}</p>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}
