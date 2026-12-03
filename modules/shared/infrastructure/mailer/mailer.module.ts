import { MailerModule as Mailer } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as fs from 'node:fs';
import * as path from 'node:path';

dotenv.config();
@Module({
  imports: [
    Mailer.forRootAsync({
      useFactory: async () => {
        const authType = process.env.MAIL_AUTH || 'no_auth';
        const transportConfig: any = {
          host: process.env.MAIL_HOST,
          port: Number(process.env.MAIL_PORT) || 587,
          secure: Number(process.env.MAIL_PORT) === 465,
          pool: true,
          maxConnections: 3,
          maxMessages: 100,
          rateDelta: 1000,
          rateLimit: 14,
          connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 30000,
        };
        if (authType === 'login') {
          transportConfig['auth'] = {
            user: process.env.MAIL_USERNAME,
            pass: process.env.MAIL_PASSWORD,
          };
        } else if (authType === 'oauth2_two_legged') {
          let clientId = process.env.MAIL_CLIENT_ID;
          let privateKey = process.env.MAIL_PRIVATE_KEY;

          const credentialsPath = process.env.MAIL_CREDENTIALS_PATH;
          if (credentialsPath) {
            try {
              const resolvedPath = path.isAbsolute(credentialsPath)
                ? credentialsPath
                : path.join(process.cwd(), credentialsPath);
              if (fs.existsSync(resolvedPath)) {
                const serviceAccount = JSON.parse(
                  fs.readFileSync(resolvedPath, 'utf8'),
                );
                clientId = serviceAccount.client_id;
                privateKey = serviceAccount.private_key;
              }
            } catch (err) {
              console.error(
                'Failed to load mailer service account from path:',
                credentialsPath,
                err,
              );
            }
          }

          transportConfig['auth'] = {
            type: 'OAuth2',
            user: process.env.MAIL_USERNAME,
            serviceClient: clientId,
            privateKey: privateKey,
          };
        }
        return {
          transport: transportConfig,
          defaults: {
            from: {
              address: `<${process.env.MAIL_SENDER_EMAIL}>`,
            },
          },
        };
      },
    }),
  ],
})
export class MailerModule {}
