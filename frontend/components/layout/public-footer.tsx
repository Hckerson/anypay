import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { FooterCredits } from "@/components/layout/footer-credits";
import { FooterLink } from "@/components/layout/footer-link";
import { FooterSocial } from "@/components/layout/footer-social";
import { HOME_ROUTE } from "@/lib/constants";
import {
    copyrightLine,
    FOOTER_CATEGORIES,
    FOOTER_NAV_LABEL,
    FOOTER_TAGLINE,
    SITE_NAME,
} from "@/lib/site/constants";

export function PublicFooter() {
    return (
        <footer className="bg-background print:hidden">
            <div className="px-4 pt-16 pb-(--spacing-10) sm:px-6 lg:px-8">
                <div className="max-w-page mx-auto flex flex-col gap-12">
                    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
                        <div className="flex flex-col items-start gap-6">
                            <div className="flex flex-col gap-3">
                                <Link
                                    href={HOME_ROUTE}
                                    className="min-h-target-min rounded-ndeko-md focus-visible:ring-focus pointer-coarse:min-h-touch-min flex items-center gap-2 self-start text-base font-semibold outline-none focus-visible:ring-3"
                                >
                                    <Mark className="size-6" />
                                    {SITE_NAME}
                                </Link>
                                <p className="text-muted-foreground max-w-xs text-sm text-pretty">
                                    {FOOTER_TAGLINE}
                                </p>
                            </div>
                        </div>
                        <nav
                            aria-label={FOOTER_NAV_LABEL}
                            className="grid grid-cols-2 gap-x-6 gap-y-(--spacing-10) sm:grid-cols-2"
                        >
                            {FOOTER_CATEGORIES.map((category) => (
                                <div
                                    key={category.title}
                                    className="flex flex-col gap-3"
                                >
                                    <h2 className="text-caption text-muted-foreground font-medium">
                                        {category.title}
                                    </h2>
                                    <ul className="flex flex-col gap-2 leading-6">
                                        {category.links.map((link) => (
                                            <li key={link.label}>
                                                <FooterLink
                                                    href={link.href}
                                                    label={link.label}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </nav>
                    </div>
                    <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-caption text-muted-foreground">
                            {copyrightLine(new Date().getFullYear())}
                        </p>
                        <FooterSocial />
                    </div>
                </div>
            </div>
            <div className="border-border border-t">
                <div className="max-w-page text-caption text-text-secondary mx-auto flex w-full flex-wrap items-center justify-between gap-(--gaps-md) px-(--paddings-md) py-(--paddings-md) sm:px-(--paddings-lg)">
                    <FooterCredits />
                </div>
            </div>
        </footer>
    );
}
