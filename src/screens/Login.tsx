import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Field, TextInput } from '../components/Field';
import { LogoMark } from '../components/LogoMark';

export function Login() {
  const navigate = useNavigate();

  return (
    <div className="app login">
      <div className="login__brand">
        <div className="app-icon" style={{ width: 72, height: 72, borderRadius: 22 }}>
          <LogoMark size={52} drop="var(--cream)" leaf="var(--olive-600)" />
        </div>
        <h1 className="wordmark">Savia</h1>
        <p className="muted" style={{ fontSize: 14, textAlign: 'center' }}>
          Gestión de las fincas de la familia
        </p>
      </div>

      <form
        className="login__form"
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/fincas');
        }}
      >
        <Field id="email" label="Correo electrónico">
          <TextInput id="email" type="email" autoComplete="email" placeholder="nombre@correo.com" style={{ padding: '0 14px' }} />
        </Field>
        <Field id="password" label="Contraseña">
          <TextInput id="password" type="password" autoComplete="current-password" placeholder="Tu contraseña" style={{ padding: '0 14px' }} />
        </Field>
        <a href="#" className="text-link">
          ¿Has olvidado la contraseña?
        </a>
        <Button type="submit" style={{ marginTop: 4 }}>
          Entrar
        </Button>
        <div className="muted" style={{ textAlign: 'center' }}>
          o
        </div>
        <Button variant="outline">Entrar con código de invitación</Button>
      </form>

      <div className="login__footer">
        ¿Primera vez?{' '}
        <a href="#" className="text-link">
          Crear cuenta
        </a>
      </div>
    </div>
  );
}
