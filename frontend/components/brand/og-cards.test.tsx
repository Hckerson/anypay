import { ImageResponse } from "next/og";
import { describe, expect, it } from "vitest";
import { OgBillCard } from "@/components/brand/og-bill-card";
import { OgSiteCard } from "@/components/brand/og-site-card";
import { OG_SIZE } from "@/lib/brand/constants";
import { ogFonts } from "@/lib/brand/og-fonts";
import { ogColors } from "@/lib/brand/token-colors";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

const render = async (card: React.ReactElement) => {
    const response = new ImageResponse(card, { ...OG_SIZE, fonts: ogFonts() });
    return new Uint8Array(await response.arrayBuffer());
};

describe("share cards", () => {
    it("renders the site card as a PNG", async () => {
        const png = await render(<OgSiteCard colors={ogColors()} />);
        expect([...png.slice(0, 4)]).toEqual(PNG_SIGNATURE);
    });

    it("renders a naira bill card as a PNG", async () => {
        const png = await render(
            <OgBillCard
                colors={ogColors()}
                amount="₦15,000.00"
                network="Devnet · test money"
                status="Awaiting payment"
                paysTo="7xKp…3fQa"
            />,
        );
        expect([...png.slice(0, 4)]).toEqual(PNG_SIGNATURE);
    });
});
