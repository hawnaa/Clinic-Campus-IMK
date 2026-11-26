ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS student_email VARCHAR(120) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS visit_purpose VARCHAR(80) NOT NULL DEFAULT 'General Check-up';

CREATE TABLE IF NOT EXISTS public.student_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(100) NOT NULL,
  student_npm VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  faculty VARCHAR(100) NOT NULL DEFAULT 'Teknologi Industri (Informatika)',
  phone_number VARCHAR(20) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.clinic_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_npm VARCHAR(20) NOT NULL DEFAULT '',
  student_name VARCHAR(100) NOT NULL DEFAULT 'Mahasiswa',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT SELECT, INSERT, UPDATE ON public.student_accounts TO anon, authenticated;
GRANT SELECT, INSERT ON public.clinic_messages TO anon, authenticated;

ALTER TABLE public.student_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "student_accounts_select"
  ON public.student_accounts
  FOR SELECT
  TO anon, authenticated
  USING (char_length(trim(student_npm)) >= 8);

CREATE POLICY "student_accounts_insert"
  ON public.student_accounts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(full_name)) >= 3
    AND char_length(trim(student_npm)) >= 8
    AND position('@' IN email) > 1
  );

CREATE POLICY "student_accounts_update"
  ON public.student_accounts
  FOR UPDATE
  TO anon, authenticated
  USING (char_length(trim(student_npm)) >= 8)
  WITH CHECK (char_length(trim(password_hash)) >= 20);

CREATE POLICY "clinic_messages_select"
  ON public.clinic_messages
  FOR SELECT
  TO anon, authenticated
  USING (char_length(trim(message)) >= 1);

CREATE POLICY "clinic_messages_insert"
  ON public.clinic_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(trim(message)) >= 3);
