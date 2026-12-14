import type { CSSProperties } from "react";

export function HoldSeam({ share }: { share: number }) {
    return (
        <div aria-hidden="true" data-slot="hold-seam" data-moment="price-hold" className="hold-seam">
            <span style={{ "--hold": share } as CSSProperties} />
        </div>
    );
}
