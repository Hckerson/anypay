export function isActiveHref(href: string, pathname: string) {
    if (href === pathname) return true;
    return href !== "/" && pathname.startsWith(`${href.replace(/\/$/, "")}/`);
}
