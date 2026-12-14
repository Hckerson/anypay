import { useSyncExternalStore } from "react";
import { readCreateOpen, readServerCreateOpen, setCreateOpen, subscribeCreateOpen } from "@/lib/users/create-store";

export const useCreateOpen = () => [useSyncExternalStore(subscribeCreateOpen, readCreateOpen, readServerCreateOpen), setCreateOpen] as const;
