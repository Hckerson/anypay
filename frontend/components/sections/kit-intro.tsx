import { KIT_INTRO, KIT_TITLE } from "@/lib/kit/constants";

export function KitIntro() {
    return (
        <header className="flex flex-col gap-(--gaps-sm)">
            <h1 className="text-h1 text-text">{KIT_TITLE}</h1>
            <p className="text-base text-text-secondary">{KIT_INTRO}</p>
        </header>
    );
}
