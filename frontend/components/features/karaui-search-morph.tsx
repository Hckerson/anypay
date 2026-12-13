"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { KarauiSearchResults } from "@/components/features/karaui-search-results";
import { useArmed } from "@/lib/hooks/use-armed";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { WALLET_COPY } from "@/lib/preview/copy";
import { KARAUI_ARM_MS, KARAUI_GLIDE, KARAUI_INPUT_FADE, KARAUI_INSTANT, KARAUI_MORPH, KW_ERROR, KW_ICON_BTN, KW_INPUT, KW_INPUT_ROW, KW_PASTE, KW_RULE, KW_SEARCH_PANEL } from "@/lib/ui/karaui-wallet";

type KarauiSearchMorphProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    recent: readonly string[];
    busy: boolean;
    onSubmit: (value: string) => boolean;
};

export function KarauiSearchMorph({ open, onOpenChange, recent, busy, onSubmit }: KarauiSearchMorphProps) {
    const reduce = usePrefersReducedMotion();
    const layoutId = `${useId()}-search`;
    const errorId = useId();
    const bodyId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState("");
    const [invalid, setInvalid] = useState(false);
    const close = useCallback(() => onOpenChange(false), [onOpenChange]);
    const armed = useArmed(open, KARAUI_ARM_MS.search, reduce);
    useDismiss(open, close, rootRef);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    const morph = reduce ? KARAUI_INSTANT : KARAUI_MORPH;
    const glide = reduce ? KARAUI_INSTANT : KARAUI_GLIDE;
    const submit = (next: string) => {
        const ok = onSubmit(next);
        setInvalid(!ok);
        if (ok) {
            setValue("");
            close();
        }
    };
    const paste = async () => {
        try {
            const text = (await navigator.clipboard.readText()).trim();
            setValue(text);
            submit(text);
        } catch {
            inputRef.current?.focus();
        }
    };

    return (
        <div ref={rootRef} className="shrink-0">
            {open ? <div aria-hidden className="size-8" /> : null}
            <AnimatePresence initial={false} mode="popLayout">
                {open ? null : (
                    <motion.button
                        key="icon"
                        layoutId={layoutId}
                        type="button"
                        aria-label={PREVIEW_COPY.label}
                        onClick={() => onOpenChange(true)}
                        transition={morph}
                        style={{ borderRadius: 12 }}
                        className={KW_ICON_BTN}
                    >
                        <HugeiconsIcon icon={Search01Icon} strokeWidth={1.8} className="size-4" />
                    </motion.button>
                )}
            </AnimatePresence>
            <AnimatePresence initial={false} mode="popLayout">
                {open ? (
                    <motion.div key="panel" layoutId={layoutId} transition={morph} style={{ borderRadius: 16 }} className={KW_SEARCH_PANEL}>
                        <form
                            role="search"
                            aria-busy={busy}
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit(value);
                            }}
                            className={KW_INPUT_ROW}
                        >
                            <motion.span layout="position" transition={glide} className="shrink-0">
                                <HugeiconsIcon icon={Search01Icon} strokeWidth={1.8} className="size-4 text-muted-foreground" aria-hidden />
                            </motion.span>
                            <motion.input
                                ref={inputRef}
                                layout="position"
                                initial={reduce ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ opacity: KARAUI_INPUT_FADE, layout: glide }}
                                value={value}
                                onChange={(event) => {
                                    setValue(event.target.value);
                                    setInvalid(false);
                                }}
                                aria-label={PREVIEW_COPY.label}
                                aria-invalid={invalid}
                                aria-describedby={invalid ? `${errorId} ${bodyId}` : bodyId}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder={WALLET_COPY.search}
                                className={KW_INPUT}
                            />
                            <button type="button" className={KW_PASTE} onClick={() => void paste()}>
                                {PREVIEW_COPY.paste}
                            </button>
                        </form>
                        <p id={bodyId} className="sr-only">
                            {PREVIEW_COPY.body}
                        </p>
                        {invalid ? (
                            <p id={errorId} className={KW_ERROR} role="alert">
                                {PREVIEW_COPY.invalid}
                            </p>
                        ) : null}
                        <div className={KW_RULE} />
                        <KarauiSearchResults recent={recent} query={value} armed={armed} reduce={reduce} onPick={submit} />
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
