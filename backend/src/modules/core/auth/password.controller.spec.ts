import { UserRole } from '../../../../generated/prisma/enums';
import type { AuthUser } from '../../../common/security';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { PasswordController } from './password.controller';

const CALLER: AuthUser = {
    id: 'usr_1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: UserRole.USER,
};

describe('PasswordController.change', () => {
    it('changes the password of the caller and returns a fresh session for it', async () => {
        const user = { id: CALLER.id, fullName: CALLER.name };
        const changePassword = jest.fn().mockResolvedValue(user);
        const session = { user: { id: CALLER.id }, accessToken: 'fresh' };
        const issue = jest.fn().mockReturnValue(session);
        const controller = new PasswordController(
            { changePassword } as unknown as UsersService,
            { issue } as unknown as AuthService,
        );
        const dto = { currentPassword: 'old-horse', newPassword: 'new-horse' };

        await expect(controller.change(CALLER, dto)).resolves.toBe(session);
        expect(changePassword).toHaveBeenCalledWith(CALLER.id, dto);
        expect(issue).toHaveBeenCalledWith(user);
    });

    it('mints nothing when the change is refused', async () => {
        const issue = jest.fn();
        const controller = new PasswordController(
            {
                changePassword: jest.fn().mockRejectedValue(new Error('no')),
            } as unknown as UsersService,
            { issue } as unknown as AuthService,
        );

        await expect(
            controller.change(CALLER, {
                currentPassword: 'x',
                newPassword: 'new-horse',
            }),
        ).rejects.toThrow('no');
        expect(issue).not.toHaveBeenCalled();
    });
});
