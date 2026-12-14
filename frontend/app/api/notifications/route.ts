import { backendFetch, relay } from "@/lib/api-server";
import { routes } from "@/lib/contract/routes";

export const GET = async () => relay(await backendFetch(routes.notificationsFeed()));
