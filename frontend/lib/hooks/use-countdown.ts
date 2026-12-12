import { useEffect, useState } from "react";
import { COUNTDOWN_TICK_MS } from "@/lib/pay/constants";
import { deadlineMs, secondsLeft, type Deadline } from "@/lib/pay/countdown";
import { serverNow } from "@/lib/server-clock";

export const useCountdown = (deadline: Deadline) => {
    const [now, setNow] = useState<number | null>(null);
    const at = deadlineMs(deadline);

    useEffect(() => {
        if (at === null) return;
        const tick = () => setNow(serverNow());
        const timer = setInterval(tick, COUNTDOWN_TICK_MS);
        const first = setTimeout(tick, 0);
        return () => {
            clearInterval(timer);
            clearTimeout(first);
        };
    }, [at]);

    const seconds = now === null ? null : secondsLeft(at, now);

    return { secondsLeft: seconds, expired: seconds === 0 };
};
