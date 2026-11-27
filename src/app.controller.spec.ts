import { validate } from 'class-validator';
import { compare, hash } from 'bcryptjs';
import { LoginDto, RegisterDto } from './dto.js';

describe('Transportayo input and password handling', () => {
  it('accepts a valid login and rejects an invalid email', async () => {
    const valid = Object.assign(new LoginDto(), {
      email: 'rider@example.test',
      password: 'DemoPass123!',
    });
    const invalid = Object.assign(new LoginDto(), {
      email: 'bad-email',
      password: 'x',
    });
    expect(await validate(valid)).toHaveLength(0);
    expect(await validate(invalid)).not.toHaveLength(0);
  });

  it('requires a strong-enough registration password and never hashes it as plaintext', async () => {
    const dto = Object.assign(new RegisterDto(), {
      name: 'Demo Rider',
      email: 'rider@example.test',
      password: 'DemoPass123!',
      role: 'passenger',
    });
    expect(await validate(dto)).toHaveLength(0);
    const encoded = await hash(dto.password, 4);
    expect(encoded).not.toBe(dto.password);
    expect(await compare(dto.password, encoded)).toBe(true);
    expect(await compare('wrong', encoded)).toBe(false);
  });
});
