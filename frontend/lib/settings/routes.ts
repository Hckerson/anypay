import { NEXT_PARAM } from "@/lib/auth/constants";
import { LOGIN_ROUTE } from "@/lib/constants";
import { SETTINGS_ROUTE } from "@/lib/dashboard/constants";

export const SETTINGS_SIGN_IN_AGAIN = `${LOGIN_ROUTE}?${NEXT_PARAM}=${encodeURIComponent(SETTINGS_ROUTE)}`;
