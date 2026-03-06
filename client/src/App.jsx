import { useState } from 'react';
import UserAuth from './components/UserAuth';
import AdminAuth from './components/AdminAuth';
import AdminUsers from './components/AdminUsers';
import AdminPublications from './components/AdminPublications';
import AdminConversations from './components/AdminConversations';
import AdminSettings from './components/AdminSettings';
import UserPublications from './components/UserPublications';
import UserConversation from './components/UserConversation';
import UserNotifications from './components/UserNotifications';
import UserAccount from './components/UserAccount';

const TABS = [
  { id: 'user-auth', label: 'User Auth' },
  { id: 'admin-auth', label: 'Admin Auth' },
  { id: 'admin-users', label: 'Admin - Users' },
  { id: 'admin-publications', label: 'Admin - Publications' },
  { id: 'admin-conversations', label: 'Admin - Messages' },
  { id: 'admin-settings', label: 'Admin - Settings' },
  { id: 'user-publications', label: 'User - Publications' },
  { id: 'user-conversation', label: 'User - Message' },
  { id: 'user-notifications', label: 'User - Notifications' },
  { id: 'user-account', label: 'User - Compte' },
];

export default function App() {
  const [tab, setTab] = useState('user-auth');
  const [userToken, setUserToken] = useState(localStorage.getItem('user_token') || '');
  const [adminToken, setAdminToken] = useState(localStorage.getItem('admin_token') || '');
  const [userInfo, setUserInfo] = useState(null);
  const [adminInfo, setAdminInfo] = useState(null);

  function handleUserLogin(token, user) {
    setUserToken(token);
    setUserInfo(user);
  }

  function handleUserLogout() {
    setUserToken('');
    setUserInfo(null);
  }

  function handleAdminLogin(token, admin) {
    setAdminToken(token);
    setAdminInfo(admin);
  }

  function handleAdminLogout() {
    setAdminToken('');
    setAdminInfo(null);
  }

  return (
    <div>
      <h1>UCAN — Interface de Test Back-End</h1>
      <div>
        <strong>User:</strong>{' '}
        {userToken ? <span>[CONNECTE: {userInfo?.email || 'token present'}]</span> : <span>[non connecté]</span>}
        {' | '}
        <strong>Admin:</strong>{' '}
        {adminToken ? <span>[CONNECTE: {adminInfo?.admin_name || 'token present'}]</span> : <span>[non connecté]</span>}
      </div>
      <hr />
      <div>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            disabled={tab === t.id}
          >
            {t.label}
          </button>
        ))}
      </div>
      <hr />
      <div>
        {tab === 'user-auth' && (
          <UserAuth
            token={userToken}
            onLogin={handleUserLogin}
            onLogout={handleUserLogout}
          />
        )}
        {tab === 'admin-auth' && (
          <AdminAuth
            token={adminToken}
            onLogin={handleAdminLogin}
            onLogout={handleAdminLogout}
          />
        )}
        {tab === 'admin-users' && <AdminUsers adminToken={adminToken} />}
        {tab === 'admin-publications' && <AdminPublications adminToken={adminToken} />}
        {tab === 'admin-conversations' && <AdminConversations adminToken={adminToken} />}
        {tab === 'admin-settings' && <AdminSettings adminToken={adminToken} />}
        {tab === 'user-publications' && <UserPublications userToken={userToken} />}
        {tab === 'user-conversation' && <UserConversation userToken={userToken} />}
        {tab === 'user-notifications' && <UserNotifications userToken={userToken} />}
        {tab === 'user-account' && <UserAccount userToken={userToken} />}
      </div>
    </div>
  );
}
