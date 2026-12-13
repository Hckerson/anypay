import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { FooterCredits } from "@/components/layout/footer-credits";
import { FooterLink } from "@/components/layout/footer-link";
import { FooterNewsletter } from "@/components/layout/footer-newsletter";
import { FooterSocial } from "@/components/layout/footer-social";
import { HOME_ROUTE } from "@/lib/constants";
import { copyrightLine, FOOTER_CATEGORIES, FOOTER_NAV_LABEL, FOOTER_TAGLINE, SITE_NAME } from "@/lib/site/constants";

export function PublicFooter() {
    return (
        <footer className="bg-background print:hidden">
            <div className="px-4 pt-16 pb-(--spacing-10) sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-page flex-col gap-12">
                    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
                        <div className="flex flex-col items-start gap-6">
                            <div className="flex flex-col gap-3">
                                <Link href={HOME_ROUTE} className="flex min-h-target-min items-center gap-2 self-start rounded-ndeko-md text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-focus pointer-coarse:min-h-touch-min">
                                    <Mark className="size-6" />
                                    {SITE_NAME}
                                </Link>
                                <p className="max-w-xs text-sm text-pretty text-muted-foreground">{FOOTER_TAGLINE}</p>
                            </div>
                            <FooterNewsletter />
                        </div>
                        <nav aria-label={FOOTER_NAV_LABEL} className="grid grid-cols-2 gap-x-6 gap-y-(--spacing-10) sm:grid-cols-4">
                            {FOOTER_CATEGORIES.map((category) => (
                                <div key={category.title} className="flex flex-col gap-3">
                                    <h2 className="text-caption font-medium text-muted-foreground">{category.title}</h2>
                                    <ul className="flex flex-col gap-2 leading-6">
                                        {category.links.map((link) => (
                                            <li key={link.label}>
                                                <FooterLink href={link.href} label={link.label} />
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </nav>
                    </div>
                    <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-caption text-muted-foreground">{copyrightLine(new Date().getFullYear())}</p>
                        <FooterSocial />
                    </div>
                </div>
            </div>
            <div className="border-t border-border">
                <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-(--gaps-md) px-(--paddings-md) py-(--paddings-md) text-caption text-text-secondary sm:px-(--paddings-lg)">
                    <FooterCredits />
                </div>
            </div>
        </footer>
    );
}
