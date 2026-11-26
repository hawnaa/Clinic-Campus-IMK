ALTER TABLE public.student_accounts
  ADD COLUMN IF NOT EXISTS program_studi VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika (S1)';

UPDATE public.student_accounts
SET faculty = 'Fakultas Teknologi Industri',
    program_studi = 'Teknik Informatika (S1)'
WHERE student_npm = '51423456';
