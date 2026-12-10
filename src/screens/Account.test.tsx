import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RequireAccount } from '../components/RequireAccount';
import { UserError } from '../lib/errors';
import { fakeAccount, readyState } from '../test/fakeAccount';
import { renderScreen } from '../test/render';
import { Login } from './Login';
import { Members } from './Members';
import { SignUp } from './SignUp';

describe('Login', () => {
  it('opens the app without checking anything in local mode', async () => {
    renderScreen(<Login />, { pattern: '/' });
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByText('Ruta /fincas')).toBeInTheDocument();
  });

  it('signs in with the email and password', async () => {
    const account = fakeAccount();
    renderScreen(<Login />, { account });
    await userEvent.type(screen.getByLabelText('Correo electrónico'), ' ana@example.test ');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreta-1');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(account.signIn).toHaveBeenCalledWith('ana@example.test', 'secreta-1');
  });

  it('says what is wrong', async () => {
    const account = fakeAccount();
    account.signIn.mockRejectedValueOnce(new UserError('El correo o la contraseña no son correctos.'));
    renderScreen(<Login />, { account });
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByText('Escribe tu correo')).toBeInTheDocument();
    expect(account.signIn).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@example.test');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('El correo o la contraseña no son correctos.')).toBeInTheDocument();
  });
});

describe('SignUp', () => {
  it('creates an account that joins a household with a code', async () => {
    const account = fakeAccount();
    renderScreen(<SignUp />, { account, path: '/unirse' });
    await userEvent.type(screen.getByLabelText('Código de invitación'), 'k7qm-2xpa');
    await userEvent.type(screen.getByLabelText('Tu nombre'), 'Luis');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'luis@example.test');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'corta');
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta y unirme' }));
    expect(screen.getByText('Al menos 8 caracteres')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Contraseña'), '-y-larga');
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta y unirme' }));
    expect(account.signUp).toHaveBeenCalledWith({
      email: 'luis@example.test',
      password: 'corta-y-larga',
      displayName: 'Luis',
      household: { inviteCode: 'k7qm-2xpa' },
    });
  });

  it('asks to confirm the email when the server needs it', async () => {
    const account = fakeAccount();
    account.signUp.mockResolvedValueOnce(false);
    renderScreen(<SignUp />, { account, path: '/registro' });
    await userEvent.type(screen.getByLabelText('Nombre de la familia'), 'Familia de ejemplo');
    await userEvent.type(screen.getByLabelText('Tu nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@example.test');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreta-larga');
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText(/Te hemos enviado un correo/)).toBeInTheDocument();
    expect(account.signUp).toHaveBeenCalledWith(expect.objectContaining({ household: { name: 'Familia de ejemplo' } }));
  });
});

describe('RequireAccount', () => {
  it('sends people who are not signed in to the login', () => {
    renderScreen(<RequireAccount />, { account: fakeAccount(), path: '/fincas', pattern: '/fincas' });
    expect(screen.getByText('Ruta /')).toBeInTheDocument();
  });

  it('sends people without a household to «Bienvenida»', () => {
    const account = fakeAccount({ status: 'noHousehold', email: 'ana@example.test' });
    renderScreen(<RequireAccount />, { account, path: '/fincas', pattern: '/fincas' });
    expect(screen.getByText('Ruta /bienvenida')).toBeInTheDocument();
  });

  it('takes people already in from the login to the app', () => {
    renderScreen(<RequireAccount guest />, { account: fakeAccount(readyState), path: '/', pattern: '/' });
    expect(screen.getByText('Ruta /fincas')).toBeInTheDocument();
  });
});

describe('Members', () => {
  it('lists the household and lets an admin create an invitation code', async () => {
    const account = fakeAccount(readyState);
    renderScreen(<Members />, { account });
    expect(await screen.findByText('Luis')).toBeInTheDocument();
    expect(screen.getByText('(tú)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Crear código de invitación' }));
    expect(await screen.findByText('K7QM2XPA')).toBeInTheDocument();
    expect(screen.getByText('Caduca el 17/12/2026 · Sirve para una persona')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Hacer admin' }));
    expect(account.setRole).toHaveBeenCalledWith('u-luis', 'admin');
  });

  it('shows members no admin actions', async () => {
    const account = fakeAccount({ ...readyState, role: 'member' });
    renderScreen(<Members />, { account });
    expect(await screen.findByText('Luis')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear código de invitación' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quitar' })).not.toBeInTheDocument();
  });
});
