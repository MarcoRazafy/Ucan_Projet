-- ============================================================
-- UCAN Platform - PostgreSQL Tranokala / cPanel
-- Schema complet nettoyé depuis Supabase
-- Compatible PostgreSQL classique : pas de RLS Supabase, pas de service_role
-- Base cible : ucanmihc_ucan_platform
-- ============================================================

BEGIN;

-- ============================================================
-- 1) ADMIN
-- ============================================================
CREATE TABLE IF NOT EXISTS admin (
  id BIGSERIAL PRIMARY KEY,
  admin_name VARCHAR(80) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE admin DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2) APP_USER
-- ============================================================
CREATE TABLE IF NOT EXISTS app_user (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT,
  country VARCHAR(120),
  status VARCHAR(20) DEFAULT 'PENDING' NOT NULL,
  activated_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  google_id TEXT,
  auth_provider VARCHAR(30) DEFAULT 'LOCAL'
);

ALTER TABLE app_user DISABLE ROW LEVEL SECURITY;

-- Colonnes ajoutées au cas où la table app_user existe déjà depuis une ancienne migration
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS google_id TEXT;
ALTER TABLE app_user ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(30) DEFAULT 'LOCAL';

-- Pour accepter les comptes Google sans mot de passe local
ALTER TABLE app_user ALTER COLUMN password_hash DROP NOT NULL;

-- ============================================================
-- 3) PUBLICATION
-- ============================================================
CREATE TABLE IF NOT EXISTS publication (
  id BIGSERIAL PRIMARY KEY,
  author_admin_id BIGINT,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  image_url TEXT,
  category VARCHAR(20) NOT NULL,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE publication DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4) CONVERSATION USER <-> ADMIN
-- ============================================================
CREATE TABLE IF NOT EXISTS conversation (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE conversation DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5) MESSAGE USER <-> ADMIN
-- ============================================================
CREATE TABLE IF NOT EXISTS message (
  id BIGSERIAL PRIMARY KEY,
  conversation_id BIGINT NOT NULL,
  sender_type VARCHAR(10) NOT NULL,
  sender_user_id BIGINT,
  sender_admin_id BIGINT,
  content TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT now(),
  is_read_by_admin BOOLEAN DEFAULT false,
  is_read_by_user BOOLEAN DEFAULT false
);

ALTER TABLE message DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 6) NOTIFICATION
-- ============================================================
CREATE TABLE IF NOT EXISTS notification (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  type VARCHAR(30) NOT NULL,
  title VARCHAR(200),
  body TEXT,
  publication_id BIGINT,
  message_id BIGINT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE notification DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 7) NOTIFICATION_STATUS
-- ============================================================
CREATE TABLE IF NOT EXISTS notification_status (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  notification_id BIGINT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE notification_status DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 8) PLATFORM_SETTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS platform_settings (
  id BIGSERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE platform_settings DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- 9) AI_CONVERSATION
-- Table manquante dans ton fichier SQL initial
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_conversation (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now(),
  title VARCHAR(255)
);

ALTER TABLE ai_conversation DISABLE ROW LEVEL SECURITY;

-- Colonnes ajoutées au cas où la table existe déjà partiellement
ALTER TABLE ai_conversation ADD COLUMN IF NOT EXISTS title VARCHAR(255);

-- ============================================================
-- 10) AI_MESSAGE
-- Table manquante dans ton fichier SQL initial
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_message (
  id SERIAL PRIMARY KEY,
  ai_conversation_id INTEGER NOT NULL,
  sender_type VARCHAR(30) NOT NULL,
  content TEXT NOT NULL,
  is_read_by_user BOOLEAN NOT NULL DEFAULT false,
  sent_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE ai_message DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- CONTRAINTES / RELATIONS
-- ============================================================

-- publication.author_admin_id -> admin.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_publication_author_admin'
  ) THEN
    ALTER TABLE publication
      ADD CONSTRAINT fk_publication_author_admin
      FOREIGN KEY (author_admin_id) REFERENCES admin(id) ON DELETE SET NULL;
  END IF;
END $$;

-- conversation.user_id -> app_user.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_conversation_user'
  ) THEN
    ALTER TABLE conversation
      ADD CONSTRAINT fk_conversation_user
      FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE;
  END IF;
END $$;

-- message.conversation_id -> conversation.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_message_conversation'
  ) THEN
    ALTER TABLE message
      ADD CONSTRAINT fk_message_conversation
      FOREIGN KEY (conversation_id) REFERENCES conversation(id) ON DELETE CASCADE;
  END IF;
END $$;

-- message.sender_user_id -> app_user.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_message_sender_user'
  ) THEN
    ALTER TABLE message
      ADD CONSTRAINT fk_message_sender_user
      FOREIGN KEY (sender_user_id) REFERENCES app_user(id) ON DELETE SET NULL;
  END IF;
END $$;

-- message.sender_admin_id -> admin.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_message_sender_admin'
  ) THEN
    ALTER TABLE message
      ADD CONSTRAINT fk_message_sender_admin
      FOREIGN KEY (sender_admin_id) REFERENCES admin(id) ON DELETE SET NULL;
  END IF;
END $$;

-- notification.user_id -> app_user.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_user'
  ) THEN
    ALTER TABLE notification
      ADD CONSTRAINT fk_notification_user
      FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE;
  END IF;
END $$;

-- notification.publication_id -> publication.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_publication'
  ) THEN
    ALTER TABLE notification
      ADD CONSTRAINT fk_notification_publication
      FOREIGN KEY (publication_id) REFERENCES publication(id) ON DELETE SET NULL;
  END IF;
END $$;

-- notification.message_id -> message.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_message'
  ) THEN
    ALTER TABLE notification
      ADD CONSTRAINT fk_notification_message
      FOREIGN KEY (message_id) REFERENCES message(id) ON DELETE SET NULL;
  END IF;
END $$;

-- notification_status.user_id -> app_user.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_status_user'
  ) THEN
    ALTER TABLE notification_status
      ADD CONSTRAINT fk_notification_status_user
      FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE;
  END IF;
END $$;

-- notification_status.notification_id -> notification.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_status_notification'
  ) THEN
    ALTER TABLE notification_status
      ADD CONSTRAINT fk_notification_status_notification
      FOREIGN KEY (notification_id) REFERENCES notification(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ai_conversation.user_id -> app_user.id
-- Remarque : dans ton export Supabase, user_id est INTEGER.
-- On garde le type exporté et on ne force pas la FK vers BIGINT pour éviter une erreur de compatibilité.
-- La cohérence sera gérée côté API.

-- ai_message.ai_conversation_id -> ai_conversation.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_ai_message_conversation'
  ) THEN
    ALTER TABLE ai_message
      ADD CONSTRAINT fk_ai_message_conversation
      FOREIGN KEY (ai_conversation_id) REFERENCES ai_conversation(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Un utilisateur ne doit pas avoir deux statuts pour la même notification
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_notification_status_user_notification'
  ) THEN
    ALTER TABLE notification_status
      ADD CONSTRAINT uq_notification_status_user_notification
      UNIQUE (user_id, notification_id);
  END IF;
END $$;

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_admin_admin_name ON admin(admin_name);
CREATE INDEX IF NOT EXISTS idx_admin_email ON admin(email);

CREATE INDEX IF NOT EXISTS idx_app_user_email ON app_user(email);
CREATE INDEX IF NOT EXISTS idx_app_user_status ON app_user(status);
CREATE INDEX IF NOT EXISTS idx_app_user_google_id ON app_user(google_id);
CREATE INDEX IF NOT EXISTS idx_app_user_auth_provider ON app_user(auth_provider);

CREATE INDEX IF NOT EXISTS idx_publication_author_admin_id ON publication(author_admin_id);
CREATE INDEX IF NOT EXISTS idx_publication_category ON publication(category);
CREATE INDEX IF NOT EXISTS idx_publication_is_published ON publication(is_published);
CREATE INDEX IF NOT EXISTS idx_publication_created_at ON publication(created_at);

CREATE INDEX IF NOT EXISTS idx_conversation_user_id ON conversation(user_id);
CREATE INDEX IF NOT EXISTS idx_message_conversation_id ON message(conversation_id);
CREATE INDEX IF NOT EXISTS idx_message_sent_at ON message(sent_at);

CREATE INDEX IF NOT EXISTS idx_notification_user_id ON notification(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_created_at ON notification(created_at);
CREATE INDEX IF NOT EXISTS idx_notification_status_user_id ON notification_status(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_status_is_read ON notification_status(is_read);

CREATE INDEX IF NOT EXISTS idx_ai_conversation_user_id ON ai_conversation(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_message_conversation_id ON ai_message(ai_conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_message_sent_at ON ai_message(sent_at);

-- ============================================================
-- DONNÉES PAR DÉFAUT
-- ============================================================

INSERT INTO platform_settings (key, value) VALUES
  ('site_name', 'UCAN'),
  ('webinar_link', ''),
  ('consultation_link', ''),
  ('whatsapp_link', ''),
  ('welcome_message', 'Bienvenue sur la plateforme UCAN.')
ON CONFLICT (key) DO NOTHING;

COMMIT;

-- ============================================================
-- Vérification rapide après exécution
-- ============================================================
SELECT
  table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
