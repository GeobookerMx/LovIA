-- LovIA: explicit per-account analytics preference, owner/allowlist-only writes,
-- and enforce sensitive consent without blocking ordinary lesson progress.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';

CREATE TABLE public.analytics_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  allowed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.analytics_preferences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.analytics_preferences FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.analytics_preferences TO authenticated;
GRANT INSERT(user_id,allowed), UPDATE(user_id,allowed) ON public.analytics_preferences TO authenticated;
CREATE POLICY analytics_preferences_own_read ON public.analytics_preferences FOR SELECT TO authenticated
USING (user_id=(SELECT auth.uid()));
CREATE POLICY analytics_preferences_own_insert ON public.analytics_preferences FOR INSERT TO authenticated
WITH CHECK (user_id=(SELECT auth.uid()));
CREATE POLICY analytics_preferences_own_update ON public.analytics_preferences FOR UPDATE TO authenticated
USING (user_id=(SELECT auth.uid())) WITH CHECK (user_id=(SELECT auth.uid()));

CREATE FUNCTION lovia_private.touch_analytics_preference()
RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END;
$$;
REVOKE ALL ON FUNCTION lovia_private.touch_analytics_preference() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER analytics_preferences_timestamp BEFORE UPDATE ON public.analytics_preferences
FOR EACH ROW EXECUTE FUNCTION lovia_private.touch_analytics_preference();

-- Existing permissive INSERT policy accepted forged users, arbitrary strings and properties.
DROP POLICY IF EXISTS "Permitir inserciones publicas en analytics_events" ON public.analytics_events;
REVOKE INSERT,UPDATE,DELETE ON public.analytics_events FROM PUBLIC,anon,authenticated;
REVOKE SELECT ON public.analytics_events FROM PUBLIC,anon;
GRANT INSERT(user_id,event_type,properties), SELECT ON public.analytics_events TO authenticated;
CREATE POLICY analytics_events_authenticated_opt_in ON public.analytics_events
AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (
  user_id=(SELECT auth.uid()) AND
  event_type IN ('signup_started','signup_completed','profile_saved','doctor_application_submitted',
    'selfie_started','selfie_uploaded','test_completed','readiness_generated','radar_unlocked',
    'module_started','module_completed','improvement_plan_opened','chat_opened','error_submit',
    'error_camera','error_profile_save','session_active','login_completed','onboarding_completed')
  AND properties='{}'::jsonb
  AND EXISTS (SELECT 1 FROM public.analytics_preferences p WHERE p.user_id=(SELECT auth.uid()) AND p.allowed)
);
-- Restrictive belt-and-suspenders guard even if another permissive policy is later added.
CREATE POLICY analytics_events_owner_payload_guard ON public.analytics_events
AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (
  user_id=(SELECT auth.uid()) AND
  event_type IN ('signup_started','signup_completed','profile_saved','doctor_application_submitted',
    'selfie_started','selfie_uploaded','test_completed','readiness_generated','radar_unlocked',
    'module_started','module_completed','improvement_plan_opened','chat_opened','error_submit',
    'error_camera','error_profile_save','session_active','login_completed','onboarding_completed')
  AND properties='{}'::jsonb
  AND EXISTS (SELECT 1 FROM public.analytics_preferences p WHERE p.user_id=(SELECT auth.uid()) AND p.allowed)
);

-- Existing owner policies remain intact for reading/deleting own data.
-- Only new sensitive writes require the current affirmative legal receipt.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['journal_entries','assessments_raw','assessment_answers'] LOOP
    EXECUTE format('CREATE POLICY "LovIA sensitive insert" ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_sensitive_data_consent()))',t);
    EXECUTE format('CREATE POLICY "LovIA sensitive update" ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING ((SELECT public.has_sensitive_data_consent())) WITH CHECK ((SELECT public.has_sensitive_data_consent()))',t);
  END LOOP;
END
$$;
CREATE POLICY growth_reflection_consent_insert ON public.growth_progress
AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (nullif(btrim(reflection_answer),'') IS NULL OR (SELECT public.has_sensitive_data_consent()));
CREATE POLICY growth_reflection_consent_update ON public.growth_progress
AS RESTRICTIVE FOR UPDATE TO authenticated
USING (true)
WITH CHECK (nullif(btrim(reflection_answer),'') IS NULL OR (SELECT public.has_sensitive_data_consent()));

COMMIT;
