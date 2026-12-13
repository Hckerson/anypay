import Image from "next/image";
import { KitSection } from "@/components/features/kit-section";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { OG_BILL_ALT, OG_SITE_ALT, OG_SIZE } from "@/lib/brand/constants";
import { KIT_BILL_IMAGE_ROUTE, KIT_SECTIONS, KIT_SPECIMENS } from "@/lib/kit/constants";

const IMAGES = [
    { key: "shareSite", src: "/opengraph-image", alt: OG_SITE_ALT },
    { key: "shareBill", src: KIT_BILL_IMAGE_ROUTE, alt: OG_BILL_ALT },
] as const;

export function KitBrand() {
    return (
        <KitSection title={KIT_SECTIONS.brand}>
            {IMAGES.map((image) => (
                <KitSpecimen key={image.key} name={KIT_SPECIMENS[image.key].name} source={KIT_SPECIMENS[image.key].source}>
                    <Image
                        src={image.src}
                        alt={image.alt}
                        width={OG_SIZE.width}
                        height={OG_SIZE.height}
                        unoptimized
                        className="h-auto w-full rounded-lg border border-border"
                    />
                </KitSpecimen>
            ))}
        </KitSection>
    );
}
