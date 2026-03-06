import { useState } from 'react';
import { api } from '../api';

export default function UserConversation({ userToken }) {
  const [conv, setConv] = useState(null);
  const [messages, setMessages] = useState(null);
  const [content, setContent] = useState('');
  const [result, setResult] = useState('');

  async function loadConv() {
    try {
      const data = await api.get('/user/conversation', 'user');
      setConv(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function loadMessages() {
    try {
      const data = await api.get('/user/conversation/messages', 'user');
      setMessages(data);
      setResult('');
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const data = await api.post('/user/conversation/messages', { content }, 'user');
      setContent('');
      setResult('Envoyé: ' + JSON.stringify(data));
      loadMessages();
    } catch (err) {
      setResult('ERREUR: ' + err.message);
    }
  }

  if (!userToken) return <p><em>Connectez-vous en tant qu'utilisateur pour accéder.</em></p>;

  return (
    <div>
      <h2>Messagerie (Utilisateur)</h2>
      <button onClick={loadConv}>GET /user/conversation</button>{' '}
      <button onClick={loadMessages}>GET /user/conversation/messages</button>
      {conv && <pre>{JSON.stringify(conv, null, 2)}</pre>}
      {messages && (
        <div>
          <hr />
          <h3>Messages</h3>
          {messages.messages.map((m) => (
            <div key={m.id}>
              <strong>[{m.sender_type}]</strong> {m.content}{' '}
              <em>({new Date(m.sent_at).toLocaleString()})</em>
            </div>
          ))}
        </div>
      )}
      <hr />
      <h3>Envoyer un message à l'admin</h3>
      <form onSubmit={sendMessage}>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Votre message..." rows={3} cols={50} />
        <br />
        <button type="submit">POST /user/conversation/messages</button>
      </form>
      {result && <pre>{result}</pre>}
    </div>
  );
}
