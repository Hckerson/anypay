import type { Request } from 'express';
import type { AuthUser } from '../security';

export interface RequestWithUser extends Request {
    user: AuthUser;
}
