import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { VerificationChannel } from 'modules/identity-and-access-management/src/domain/verification-code/enums/verification-channel.enum';
import { Argon2PasswordHasher } from '../../security/argon2-password-hasher';

/**
 * Demo customers for the user app: email and phone already verified, so
 * they can sign in and book without the verification emails.
 *
 * All share SEED_DEMO_USER_PASSWORD (default `Demo@12345`). Safe to run
 * again: an existing email is skipped. Refuses to run with NODE_ENV=production.
 *
 *   npm run seed:run -- --contextName=identity-and-access-management
 */
const DEMO_USERS = [
  {
    email: 'aarav.demo@balcony.local',
    full_name: 'Aarav Sharma',
    phone: '+919800000001',
  },
  {
    email: 'diya.demo@balcony.local',
    full_name: 'Diya Iyer',
    phone: '+919800000002',
  },
  {
    email: 'kabir.demo@balcony.local',
    full_name: 'Kabir Reddy',
    phone: '+919800000003',
  },
];

export class DemoUserAccountSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Refusing to seed demo users with NODE_ENV=production');
    }

    const password = process.env.SEED_DEMO_USER_PASSWORD || 'Demo@12345';
    if (password.length < 8 || password.length > 72) {
      throw new Error('SEED_DEMO_USER_PASSWORD must be 8-72 characters');
    }

    const password_hash = await new Argon2PasswordHasher().hash(password);
    const now = new Date();

    for (const demo of DEMO_USERS) {
      const existing = await em.findOne(UserAccount, { email: demo.email });
      if (existing) continue;

      const userAccount = UserAccount.register({ ...demo, password_hash, now });
      userAccount.markVerified(VerificationChannel.EMAIL, now);
      userAccount.markVerified(VerificationChannel.PHONE, now);

      // No outbox rows: demo data, nobody needs to react to these sign-ups.
      em.persist(userAccount);
    }

    await em.flush();
  }
}
