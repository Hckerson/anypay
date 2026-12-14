"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { meshOf, NDEKO_AVATAR, NDEKO_AVATAR_FALLBACK, NDEKO_AVATAR_IMAGE } from "@/lib/ui/ndeko-mesh";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

type RootStyle = AvatarPrimitive.Root.Props["style"];

type NdekoAvatarProps = WithClassName<AvatarPrimitive.Root.Props> & { seed?: string };

function styleWithMesh(seed: string | undefined, style: RootStyle): RootStyle {
    if (seed === undefined) return style;
    const mesh = meshOf(seed);
    if (typeof style === "function") return (state) => ({ ...mesh, ...style(state) });
    return { ...mesh, ...style };
}

function NdekoAvatar({ className, seed, style, ...props }: NdekoAvatarProps) {
    return <AvatarPrimitive.Root data-slot="avatar" style={styleWithMesh(seed, style)} className={cn(NDEKO_AVATAR, seed === undefined ? "bg-muted" : "ndeko-mesh", className)} {...props} />;
}

function NdekoAvatarImage({ className, ...props }: WithClassName<AvatarPrimitive.Image.Props>) {
    return <AvatarPrimitive.Image data-slot="avatar-image" className={cn(NDEKO_AVATAR_IMAGE, className)} {...props} />;
}

function NdekoAvatarFallback({ className, ...props }: WithClassName<AvatarPrimitive.Fallback.Props>) {
    return <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={cn(NDEKO_AVATAR_FALLBACK, className)} {...props} />;
}

export { NdekoAvatar, NdekoAvatarFallback, NdekoAvatarImage };
