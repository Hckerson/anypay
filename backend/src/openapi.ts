import { DocumentBuilder, SwaggerDocumentOptions } from '@nestjs/swagger';
import { ApiErrorDto } from './common/dto';

import { ACTIONS_JSON_PATH } from './common/enums/actions';

export const API_PREFIX = 'api';

/** `actions.json` must sit at the domain root for Blink clients, outside the API prefix. */
export const GLOBAL_PREFIX_OPTIONS = { exclude: [ACTIONS_JSON_PATH] };

export const DOCS_PATH = `${API_PREFIX}/docs`;

export const swaggerConfig = new DocumentBuilder()
    .setTitle('API')
    .setDescription('Backend REST API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

export const documentOptions: SwaggerDocumentOptions = {
    extraModels: [ApiErrorDto],
};
