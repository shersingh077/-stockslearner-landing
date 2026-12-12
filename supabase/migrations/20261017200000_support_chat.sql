ALTER TABLE public.chat_messages
  ADD COLUMN IF NOT EXISTS client_request_id text;

CREATE UNIQUE INDEX IF NOT EXISTS chat_messages_client_request_id_unique
  ON public.chat_messages (client_id, client_request_id)
  WHERE client_request_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.support_conversations (
  client_id uuid PRIMARY KEY
    REFERENCES public.clients (id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'resolved')),
  last_message_at timestamptz,
  last_message_preview text,
  admin_last_read_at timestamptz,
  client_last_read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_conversations_last_message_at_idx
  ON public.support_conversations (last_message_at DESC);

INSERT INTO public.support_conversations (
  client_id,
  last_message_at,
  last_message_preview,
  admin_last_read_at,
  client_last_read_at,
  created_at,
  updated_at
)
SELECT
  client_id,
  max(created_at),
  left((array_agg(message ORDER BY created_at DESC))[1], 240),
  max(created_at),
  max(created_at),
  min(created_at),
  max(created_at)
FROM public.chat_messages
GROUP BY client_id
ON CONFLICT (client_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.sync_support_conversation_from_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.support_conversations (
    client_id,
    status,
    last_message_at,
    last_message_preview,
    created_at,
    updated_at
  )
  VALUES (
    NEW.client_id,
    'open',
    NEW.created_at,
    left(coalesce(nullif(NEW.message, ''), 'Photo attachment'), 240),
    NEW.created_at,
    NEW.created_at
  )
  ON CONFLICT (client_id) DO UPDATE
  SET
    status = CASE
      WHEN NEW.sender_type = 'client'
        AND public.support_conversations.status = 'resolved'
      THEN 'open'
      ELSE public.support_conversations.status
    END,
    last_message_at = greatest(
      coalesce(public.support_conversations.last_message_at, NEW.created_at),
      NEW.created_at
    ),
    last_message_preview = CASE
      WHEN public.support_conversations.last_message_at IS NULL
        OR NEW.created_at >= public.support_conversations.last_message_at
      THEN left(coalesce(nullif(NEW.message, ''), 'Photo attachment'), 240)
      ELSE public.support_conversations.last_message_preview
    END,
    updated_at = greatest(public.support_conversations.updated_at, NEW.created_at);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS chat_messages_sync_support_conversation
  ON public.chat_messages;

CREATE TRIGGER chat_messages_sync_support_conversation
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION public.sync_support_conversation_from_message();

CREATE TABLE IF NOT EXISTS public.support_rate_limits (
  client_id text NOT NULL,
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (client_id, window_started_at)
);

CREATE INDEX IF NOT EXISTS support_rate_limits_window_started_at_idx
  ON public.support_rate_limits (window_started_at);

CREATE OR REPLACE FUNCTION public.consume_support_rate_limit(
  p_client_id text,
  p_limit integer DEFAULT 12,
  p_window_seconds integer DEFAULT 60
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window timestamptz;
  v_count integer;
BEGIN
  IF p_client_id IS NULL
    OR p_client_id = ''
    OR p_limit < 1
    OR p_limit > 100
    OR p_window_seconds < 10
    OR p_window_seconds > 3600
  THEN
    RETURN false;
  END IF;

  v_window := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );

  INSERT INTO public.support_rate_limits (
    client_id,
    window_started_at,
    request_count
  )
  VALUES (p_client_id, v_window, 1)
  ON CONFLICT (client_id, window_started_at) DO UPDATE
  SET request_count = public.support_rate_limits.request_count + 1
  RETURNING request_count INTO v_count;

  DELETE FROM public.support_rate_limits
  WHERE window_started_at < now() - interval '1 day';

  RETURN v_count <= p_limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_support_conversations(
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_limit integer DEFAULT 50,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  client_id text,
  full_name text,
  mobile text,
  latest_message text,
  last_activity timestamptz,
  unread_count bigint,
  status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    conversation.client_id::text,
    client.full_name,
    client.mobile,
    conversation.last_message_preview,
    conversation.last_message_at,
    (
      SELECT count(*)
      FROM public.chat_messages AS message
      WHERE message.client_id = conversation.client_id
        AND message.sender_type = 'client'
        AND (
          conversation.admin_last_read_at IS NULL
          OR message.created_at > conversation.admin_last_read_at
        )
    ) AS unread_count,
    conversation.status
  FROM public.support_conversations AS conversation
  JOIN public.clients AS client
    ON client.id = conversation.client_id
  WHERE
    (p_status IS NULL OR conversation.status = p_status)
    AND (
      nullif(trim(p_search), '') IS NULL
      OR client.full_name ILIKE '%' || trim(p_search) || '%'
      OR client.mobile ILIKE '%' || trim(p_search) || '%'
      OR coalesce(conversation.last_message_preview, '')
        ILIKE '%' || trim(p_search) || '%'
    )
  ORDER BY conversation.last_message_at DESC NULLS LAST
  LIMIT greatest(1, least(p_limit, 100))
  OFFSET greatest(0, p_offset);
$$;

ALTER TABLE public.support_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.support_conversations FROM anon, authenticated;
REVOKE ALL ON public.support_rate_limits FROM anon, authenticated;
GRANT ALL ON public.support_conversations TO service_role;
GRANT ALL ON public.support_rate_limits TO service_role;

REVOKE ALL ON FUNCTION public.consume_support_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_support_rate_limit(text, integer, integer)
  TO service_role;

REVOKE ALL ON FUNCTION public.sync_support_conversation_from_message()
  FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.list_support_conversations(text, text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_support_conversations(text, text, integer, integer)
  TO service_role;
