import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { VerificationChannel } from 'modules/identity-and-access-management/src/domain/verification-code/enums/verification-channel.enum';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { Argon2PasswordHasher } from '../../security/argon2-password-hasher';

/**
 * A ready-to-use ADMIN for local development (schedule / cancel shows)
 * without going through the super-admin approval flow (ADR 006).
 * Email and phone are already verified.
 *
 * SEED_DEMO_ADMIN_EMAIL / SEED_DEMO_ADMIN_PASSWORD override the defaults.
 * Safe to run again: an existing email is left as it is (never promoted).
 * Refuses to run with NODE_ENV=production.
 *
 *   npm run seed:run -- --contextName=identity-and-access-management
 */
export class DemoAdminAccountSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Refusing to seed a demo admin with NODE_ENV=production');
    }

    const email = (
      process.env.SEED_DEMO_ADMIN_EMAIL || 'ankit@gmail.com'
    ).toLowerCase();
    const password = process.env.SEED_DEMO_ADMIN_PASSWORD || 'Ankit@1234';
    if (password.length < 8 || password.length > 72) {
      throw new Error('SEED_DEMO_ADMIN_PASSWORD must be 8-72 characters');
    }

    const existing = await em.findOne(UserAccount, { email });
    if (existing) {
      if (existing.role === UserRole.USER) {
        console.warn(
          `${email} already exists as an ordinary user; not promoting it.`,
        );
      }
      return;
    }

    const now = new Date();
    const admin = UserAccount.register({
      email,
      full_name: 'Ankit Admin',
      phone: '+919800000010',
      password_hash: await new Argon2PasswordHasher().hash(password),
      now,
    });
    admin.markVerified(VerificationChannel.EMAIL, now);
    admin.markVerified(VerificationChannel.PHONE, now);
    admin.grantAdminRole(now);

    // No outbox rows: demo data, nobody needs to react to this account.
    await em.persist(admin).flush();
  }
}
