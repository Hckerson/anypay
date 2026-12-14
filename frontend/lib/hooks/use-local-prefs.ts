"use client";

import { useSyncExternalStore } from "react";
import { readLocalPrefs, serverLocalPrefs, subscribeLocalPrefs } from "@/lib/settings/local-prefs";

export const useLocalPrefs = () => useSyncExternalStore(subscribeLocalPrefs, readLocalPrefs, serverLocalPrefs);
