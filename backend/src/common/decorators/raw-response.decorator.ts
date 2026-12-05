import { SetMetadata } from '@nestjs/common';

export const RAW_RESPONSE_KEY = 'rawResponse';

/** Opts a route out of the `ResponseInterceptor` envelope (e.g. a JSON-RPC passthrough). */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);
