import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useShop } from "@/context/ShopContext";

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const { t } = useShop();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="anim-overlay fixed inset-0 z-30 bg-black/80 backdrop-blur-sm" />
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-4">
          <DialogPrimitive.Content
            className={cn(
              "anim-modal pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden border border-line bg-coal shadow-2xl",
              wide ? "max-w-3xl" : "max-w-xl",
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line bg-iron/70 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <DialogPrimitive.Title className="font-display text-2xl font-bold uppercase leading-tight tracking-tight text-paper sm:text-3xl">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="mt-1 text-sm text-ash">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              <DialogPrimitive.Close
                aria-label={t.common.close}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-line bg-coal text-ash transition-colors hover:border-crimson hover:bg-crimson hover:text-paper"
              >
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
              {children}
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function Drawer({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  const { t } = useShop();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="anim-overlay fixed inset-0 z-30 bg-black/80 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className="anim-drawer fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-line bg-coal shadow-2xl"
        >
          <div className="flex items-center justify-between gap-4 border-b border-line bg-iron/70 px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <DialogPrimitive.Title className="font-display text-2xl font-bold uppercase leading-none text-paper">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={t.common.close}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-line bg-coal text-ash transition-colors hover:border-crimson hover:bg-crimson hover:text-paper"
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
