import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { useAccount } from '../data/account/context';
import type { Invite, Member } from '../data/account/types';
import { roleLabel } from '../domain/labels';
import type { Role } from '../domain/types';
import { today } from '../lib/dates';
import { userMessage } from '../lib/errors';
import { formatDate, formatDetails } from '../lib/format';

const failure = (error: unknown) => userMessage(error, 'No se ha podido completar. Inténtalo otra vez.');

/** Who is in the household; admins invite people and manage roles. Needs a connection. */
export function Members() {
  const { account, state } = useAccount();
  const [members, setMembers] = useState<Member[]>();
  const [invite, setInvite] = useState<Invite>();
  const [message, setMessage] = useState('');

  const load = useCallback(
    () =>
      account.members().then(setMembers, (error) => {
        setMembers([]);
        setMessage(failure(error));
      }),
    [account],
  );
  useEffect(() => {
    void load();
  }, [load]);

  if (state.status !== 'ready') return <Navigate to="/ajustes" replace />;
  const admin = state.role === 'admin';

  async function act(action: () => Promise<unknown>) {
    setMessage('');
    try {
      await action();
      await load();
    } catch (error) {
      setMessage(failure(error));
    }
  }

  const setRole = (member: Member, role: Role) => act(() => account.setRole(member.userId, role));
  const remove = (member: Member) => {
    if (window.confirm(`${member.displayName} dejará de ver los datos de la familia. ¿Seguir?`))
      void act(() => account.removeMember(member.userId));
  };

  return (
    <>
      <PageTitle back={{ to: '/ajustes', label: 'Ajustes' }} eyebrow={state.householdName} title="Miembros" />
      <div className="stack">
        {members?.map((member) => (
          <Card key={member.userId} compact className="member">
            <div className="member__row">
              <strong>
                {member.displayName}
                {member.me && <span className="muted"> (tú)</span>}
              </strong>
              <Badge tone={member.role === 'admin' ? 'ok' : 'young'}>{roleLabel[member.role]}</Badge>
            </div>
            {admin && !member.me && (
              <div className="member__actions">
                <Button
                  variant="outline"
                  small
                  onClick={() => void setRole(member, member.role === 'admin' ? 'member' : 'admin')}
                >
                  {member.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                </Button>
                <Button variant="outline" small onClick={() => remove(member)}>
                  Quitar
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {admin && (
        <>
          <h2 className="section-title">Invitar</h2>
          <div className="stack stack--flush-top">
            {invite ? (
              <Card tone="highlight">
                <p className="invite-code">{invite.code}</p>
                <p className="muted">
                  {formatDetails([
                    `Caduca el ${formatDate(today(new Date(invite.expiresAt)))}`,
                    'Sirve para una persona',
                  ])}
                </p>
                <p className="muted">Que lo escriba en «Entrar con código de invitación» al crear su cuenta.</p>
              </Card>
            ) : (
              <p className="muted">Crea un código para cada persona que quieras invitar.</p>
            )}
            <Button variant="outline" onClick={() => void act(async () => setInvite(await account.createInvite()))}>
              Crear código de invitación
            </Button>
          </div>
        </>
      )}

      <div className="stack stack--flush-top" role="status">
        {message && <p className="muted">{message}</p>}
      </div>
    </>
  );
}
