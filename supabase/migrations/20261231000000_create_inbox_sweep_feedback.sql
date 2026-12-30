-- Feedback people send from the Inbox Sweep extension. The forms script adds rows; the public key can add, never read.
CREATE TABLE public.inbox_sweep_feedback (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text CHECK (kind IS NULL OR char_length(kind) <= 60),
    note text CHECK (note IS NULL OR char_length(note) <= 6000),
    email text CHECK (email IS NULL OR char_length(email) <= 320),
    version text CHECK (version IS NULL OR char_length(version) <= 40),
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.inbox_sweep_feedback ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.inbox_sweep_feedback FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.inbox_sweep_feedback TO anon, authenticated;

CREATE POLICY "forms script can add feedback"
    ON public.inbox_sweep_feedback
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);
