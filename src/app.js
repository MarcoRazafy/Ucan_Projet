const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const adminAuthRoutes = require('./routes/adminAuth');
const adminUsersRoutes = require('./routes/adminUsers');
const adminPublicationsRoutes = require('./routes/adminPublications');
const adminConversationsRoutes = require('./routes/adminConversations');
const adminSettingsRoutes = require('./routes/adminSettings');
const publicationsRoutes = require('./routes/publications');
const userConversationRoutes = require('./routes/userConversation');
const userNotificationsRoutes = require('./routes/userNotifications');
const settingsRoutes = require('./routes/settings');
const userAccountRoutes = require('./routes/userAccount');
const userAiConversationRoutes = require('./routes/userAiConversation');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', project: 'UCAN' }));

app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/publications', adminPublicationsRoutes);
app.use('/api/admin/conversations', adminConversationsRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);

app.use('/api/publications', publicationsRoutes);
app.use('/api/user/conversation', userConversationRoutes);
app.use('/api/user/notifications', userNotificationsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/user/account', userAccountRoutes);
app.use('/api/user/ai', userAiConversationRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Erreur interne' });
});

module.exports = app;
