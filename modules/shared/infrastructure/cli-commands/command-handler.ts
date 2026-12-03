import { CommandFactory } from 'nest-commander';
import { COMMAND_MAP } from './module.map';

async function bootstrap() {
  const command = process.argv[2];
  const targetModule = COMMAND_MAP[command];

  if (!targetModule) {
    throw new Error(
      `Invalid or missing command "${command}". Available commands: ${Object.keys(
        COMMAND_MAP,
      ).join(', ')}`,
    );
  }

  await CommandFactory.run(targetModule, ['warn', 'error', 'log']);
}

bootstrap();
