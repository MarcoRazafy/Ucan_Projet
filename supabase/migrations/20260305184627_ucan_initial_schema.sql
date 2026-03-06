/*
  # UCAN Platform — Initial Schema

  ## Summary
  Creates the complete database schema for the UCAN digital platform.

  ## New Tables

  ### A) admin
  - Stores admin account (seeded, not created via UI)
  - Fields: id, admin_name (unique), email, password_hash, created_at, updated_at

  ### B) app_user
  - Stores platform users with subscription management
  - Fields: id, name, email (unique), password_hash, country, status (PENDING/ACTIVE/SUSPENDED/DELETED),
    activated_at, subscription_expires_at, created_at, updated_at

  ### C) publication
  - Admin-created content (immigration, job, study posts)
  - Fields: id, author_admin_id (FK admin), title, content, image_url, category, is_published, created_at, updated_at

  ### D) conversation
  - One conversation per user (user ↔ admin chat)
  - Fields: id, user_id (FK app_user), created_at, updated_at

  ### E) message
  - Chat messages within conversations
  - Fields: id, conversation_id, sender_type (USER/ADMIN), sender_user_id, sender_admin_id,
    content, sent_at, is_read_by_admin, is_read_by_user

  ### F) notification
  - User notifications (NEW_PUBLICATION, NEW_MESSAGE, SYSTEM)
  - Fields: id, user_id, type, title, body, publication_id, message_id, created_at

  ### G) notification_status
  - Tracks read/unread state per user per notification (red dot)
  - Fields: id, user_id, notification_id, is_read, read_at, created_at

  ### H) platform_settings
  - Configurable links (webinar, consultation)
  - Fields: id, key, value, updated_at

  ## Security
  - RLS enabled on all tables
  - No public access; all access controlled via service role from the Node.js backend

  ## Notes
  1. Admin is seeded separately after schema creation
  2. User status defaults to PENDING on registration
  3. subscription_expires_at set to now() + 30 days on activation
*/

-- A) admin table
CREATE TABLE IF NOT EXISTS admin (
  id BIGSERIAL PRIMARY KEY,
  admin_name VARCHAR(80) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE admin ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on admin"
  ON admin FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on admin"
  ON admin FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on admin"
  ON admin FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on admin"
  ON admin FOR DELETE
  TO service_role
  USING (true);

-- B) app_user table
CREATE TABLE IF NOT EXISTS app_user (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  country VARCHAR(120),
  status VARCHAR(20) DEFAULT 'PENDING' NOT NULL,
  activated_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE app_user ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on app_user"
  ON app_user FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on app_user"
  ON app_user FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on app_user"
  ON app_user FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on app_user"
  ON app_user FOR DELETE
  TO service_role
  USING (true);

-- C) publication table
CREATE TABLE IF NOT EXISTS publication (
  id BIGSERIAL PRIMARY KEY,
  author_admin_id BIGINT REFERENCES admin(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  image_url TEXT,
  category VARCHAR(20) NOT NULL,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE publication ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on publication"
  ON publication FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on publication"
  ON publication FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on publication"
  ON publication FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on publication"
  ON publication FOR DELETE
  TO service_role
  USING (true);

-- D) conversation table
CREATE TABLE IF NOT EXISTS conversation (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE conversation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on conversation"
  ON conversation FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on conversation"
  ON conversation FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on conversation"
  ON conversation FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on conversation"
  ON conversation FOR DELETE
  TO service_role
  USING (true);

-- E) message table
CREATE TABLE IF NOT EXISTS message (
  id BIGSERIAL PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
  sender_type VARCHAR(10) NOT NULL,
  sender_user_id BIGINT REFERENCES app_user(id) ON DELETE SET NULL,
  sender_admin_id BIGINT REFERENCES admin(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT now(),
  is_read_by_admin BOOLEAN DEFAULT false,
  is_read_by_user BOOLEAN DEFAULT false
);

ALTER TABLE message ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on message"
  ON message FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on message"
  ON message FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on message"
  ON message FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on message"
  ON message FOR DELETE
  TO service_role
  USING (true);

-- F) notification table
CREATE TABLE IF NOT EXISTS notification (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  title VARCHAR(200),
  body TEXT,
  publication_id BIGINT REFERENCES publication(id) ON DELETE SET NULL,
  message_id BIGINT REFERENCES message(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE notification ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on notification"
  ON notification FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on notification"
  ON notification FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on notification"
  ON notification FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on notification"
  ON notification FOR DELETE
  TO service_role
  USING (true);

-- G) notification_status table
CREATE TABLE IF NOT EXISTS notification_status (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
  notification_id BIGINT NOT NULL REFERENCES notification(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, notification_id)
);

ALTER TABLE notification_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on notification_status"
  ON notification_status FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on notification_status"
  ON notification_status FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on notification_status"
  ON notification_status FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on notification_status"
  ON notification_status FOR DELETE
  TO service_role
  USING (true);

-- H) platform_settings table
CREATE TABLE IF NOT EXISTS platform_settings (
  id BIGSERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on platform_settings"
  ON platform_settings FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Service role insert on platform_settings"
  ON platform_settings FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role update on platform_settings"
  ON platform_settings FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role delete on platform_settings"
  ON platform_settings FOR DELETE
  TO service_role
  USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_app_user_status ON app_user(status);
CREATE INDEX IF NOT EXISTS idx_app_user_email ON app_user(email);
CREATE INDEX IF NOT EXISTS idx_publication_category ON publication(category);
CREATE INDEX IF NOT EXISTS idx_publication_is_published ON publication(is_published);
CREATE INDEX IF NOT EXISTS idx_conversation_user_id ON conversation(user_id);
CREATE INDEX IF NOT EXISTS idx_message_conversation_id ON message(conversation_id);
CREATE INDEX IF NOT EXISTS idx_notification_user_id ON notification(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_status_user_id ON notification_status(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_status_is_read ON notification_status(is_read);

-- Default platform settings
INSERT INTO platform_settings (key, value) VALUES
  ('webinar_link', ''),
  ('consultation_link', '')
ON CONFLICT (key) DO NOTHING;

