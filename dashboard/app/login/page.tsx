import type { Metadata } from 'next';
import { login } from './actions';

export const metadata: Metadata = { title: 'Đăng nhập · Theo dõi bot' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { error } = await searchParams;
  return (
    <main className="login">
      <form action={login} className="card login-card">
        <h1>Theo dõi bot</h1>
        <p className="muted">Nhập mật khẩu trang theo dõi.</p>
        <label htmlFor="password" className="sr-only">
          Mật khẩu
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus placeholder="Mật khẩu" />
        {error ? <p className="error">Sai mật khẩu.</p> : null}
        <button type="submit">Đăng nhập</button>
      </form>
    </main>
  );
}
