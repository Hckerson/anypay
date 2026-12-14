import { HIDDEN_SPLIT, URL_PARTS } from "@/lib/qr/check";
import { QR_SHARE_COPY } from "@/lib/pay/share-copy";
import { QR_SHARE_HIDDEN } from "@/lib/ui/qr-share";

const HEX = 16;
const CODE_WIDTH = 4;

const mark = (text: string) =>
    text.split(HIDDEN_SPLIT).map((part, i) =>
        i % 2 ? (
            <mark key={i} title={QR_SHARE_COPY.unicode(part.charCodeAt(0).toString(HEX).toUpperCase().padStart(CODE_WIDTH, "0"))} className={QR_SHARE_HIDDEN}>
                {QR_SHARE_COPY.hiddenMark}
            </mark>
        ) : (
            part
        ),
    );

export function QrShareReadback({ url }: { url: string }) {
    const match = url.match(URL_PARTS);
    if (!match) return <>{mark(url)}</>;
    return (
        <>
            <span className="text-muted-foreground">{mark(match[1])}</span>
            <span className="font-semibold text-text">{mark(match[2])}</span>
            {mark(match[3])}
        </>
    );
}
