"use client";

import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { FooterSubscribed } from "@/components/layout/footer-subscribed";
import { NdekoAnimatedSize } from "@/components/ui/ndeko-animated-size";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { NdekoField, NdekoFieldDescription, NdekoFieldError, NdekoFieldLabel } from "@/components/ui/ndeko-field";
import { NdekoInput } from "@/components/ui/ndeko-input";
import { announce } from "@/lib/announce";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { NEWSLETTER, NEWSLETTER_SUBMIT_DELAY_MS } from "@/lib/site/constants";
import { emailErrorOf, type NewsletterStatus, panelVariantsOf, spinnerVariantsOf } from "@/lib/site/newsletter";
import { NDEKO_PANEL_TRANSITION } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

export function FooterNewsletter() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
    const [status, setStatus] = useState<NewsletterStatus>("idle");
    const inputRef = useRef<HTMLInputElement>(null);
    const refocusInput = useRef(false);
    const shouldReduceMotion = usePrefersReducedMotion();
    const panelVariants = panelVariantsOf(shouldReduceMotion);
    const isSubmitting = status === "submitting";
    const hasError = error !== null;

    useEffect(() => {
        if (!isSubmitting) return;
        const timeout = window.setTimeout(() => {
            setStatus("subscribed");
            announce(NEWSLETTER.subscribed);
        }, NEWSLETTER_SUBMIT_DELAY_MS);
        return () => window.clearTimeout(timeout);
    }, [isSubmitting]);

    useEffect(() => {
        if (status !== "idle" || !refocusInput.current) return;
        refocusInput.current = false;
        inputRef.current?.focus();
    }, [status]);

    const changeEmail = (event: ChangeEvent<HTMLInputElement>) => {
        setEmail(event.target.value);
        if (hasTriedSubmit) setError(emailErrorOf(event.target.value));
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextError = emailErrorOf(email);
        setHasTriedSubmit(true);
        setError(nextError);
        if (nextError) {
            inputRef.current?.focus();
            return;
        }
        setStatus("submitting");
    };

    const startOver = () => {
        setEmail("");
        setError(null);
        setHasTriedSubmit(false);
        refocusInput.current = true;
        setStatus("idle");
    };

    return (
        <NdekoAnimatedSize className="w-full max-w-sm" contentClassName="relative">
            <AnimatePresence mode="popLayout" initial={false}>
                {status === "subscribed" && <FooterSubscribed email={email.trim()} variants={panelVariants} onStartOver={startOver} />}
                {status !== "subscribed" && (
                    <motion.form key="form" noValidate onSubmit={submit} variants={panelVariants} initial="enter" animate="visible" exit="exit" transition={NDEKO_PANEL_TRANSITION}>
                        <NdekoField invalid={hasError}>
                            <NdekoFieldLabel>{NEWSLETTER.label}</NdekoFieldLabel>
                            <div className="flex gap-2">
                                <NdekoInput ref={inputRef} type="email" name="email" autoComplete="email" placeholder={NEWSLETTER.placeholder} value={email} onChange={changeEmail} readOnly={isSubmitting} />
                                <NdekoButton type="submit" variant="outline" disabled={isSubmitting} focusableWhenDisabled className="data-disabled:opacity-100">
                                    <span className="grid place-items-center">
                                        <span className={cn("col-start-1 row-start-1", isSubmitting && "invisible")}>{NEWSLETTER.submit}</span>
                                        <AnimatePresence initial={false}>
                                            {isSubmitting && (
                                                <motion.span key="spinner" className="col-start-1 row-start-1 flex" variants={spinnerVariantsOf(shouldReduceMotion)} initial="enter" animate="visible" exit="exit" transition={NDEKO_PANEL_TRANSITION}>
                                                    <HugeiconsIcon icon={Loading03Icon} className="animate-spin" />
                                                    <span className="sr-only">{NEWSLETTER.submitting}</span>
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </span>
                                </NdekoButton>
                            </div>
                            {hasError && <NdekoFieldError match>{error}</NdekoFieldError>}
                            {!hasError && <NdekoFieldDescription>{NEWSLETTER.description}</NdekoFieldDescription>}
                        </NdekoField>
                    </motion.form>
                )}
            </AnimatePresence>
        </NdekoAnimatedSize>
    );
}
