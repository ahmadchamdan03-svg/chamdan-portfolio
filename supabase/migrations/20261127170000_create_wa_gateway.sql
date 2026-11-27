-- Fase WA Gateway: Multi-Device & API Gateway tables, triggers, RLS, and Realtime

CREATE TABLE IF NOT EXISTS public.wa_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  device_name TEXT NOT NULL,
  phone_number TEXT,
  status TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'scanning')),
  api_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_sessions (
  id TEXT PRIMARY KEY,
  creds JSONB NOT NULL DEFAULT '{}'::jsonb,
  keys JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES public.wa_devices(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_log TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_locks (
  device_id TEXT PRIMARY KEY,
  locked_by TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wa_devices_api_key ON public.wa_devices (api_key);
CREATE INDEX IF NOT EXISTS idx_wa_devices_created_at ON public.wa_devices (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wa_outbox_device_status_created ON public.wa_outbox (device_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wa_locks_expires_at ON public.wa_locks (expires_at);

CREATE OR REPLACE FUNCTION public.set_wa_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_wa_devices_updated_at ON public.wa_devices;
CREATE TRIGGER trg_wa_devices_updated_at
  BEFORE UPDATE ON public.wa_devices
  FOR EACH ROW
  EXECUTE FUNCTION public.set_wa_updated_at();

DROP TRIGGER IF EXISTS trg_wa_sessions_updated_at ON public.wa_sessions;
CREATE TRIGGER trg_wa_sessions_updated_at
  BEFORE UPDATE ON public.wa_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_wa_updated_at();

DROP TRIGGER IF EXISTS trg_wa_outbox_updated_at ON public.wa_outbox;
CREATE TRIGGER trg_wa_outbox_updated_at
  BEFORE UPDATE ON public.wa_outbox
  FOR EACH ROW
  EXECUTE FUNCTION public.set_wa_updated_at();

ALTER TABLE public.wa_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_locks ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wa_devices, public.wa_sessions, public.wa_outbox, public.wa_locks FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wa_devices, public.wa_sessions, public.wa_outbox, public.wa_locks TO authenticated, service_role;

DROP POLICY IF EXISTS "Authenticated users manage wa_devices" ON public.wa_devices;
CREATE POLICY "Authenticated users manage wa_devices"
  ON public.wa_devices
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users manage wa_sessions" ON public.wa_sessions;
CREATE POLICY "Authenticated users manage wa_sessions"
  ON public.wa_sessions
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users manage wa_outbox" ON public.wa_outbox;
CREATE POLICY "Authenticated users manage wa_outbox"
  ON public.wa_outbox
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users manage wa_locks" ON public.wa_locks;
CREATE POLICY "Authenticated users manage wa_locks"
  ON public.wa_locks
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);

ALTER TABLE public.wa_devices REPLICA IDENTITY FULL;
ALTER TABLE public.wa_outbox REPLICA IDENTITY FULL;
ALTER TABLE public.wa_locks REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'wa_outbox'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_outbox;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'wa_locks'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_locks;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'wa_devices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_devices;
  END IF;
END $$;
