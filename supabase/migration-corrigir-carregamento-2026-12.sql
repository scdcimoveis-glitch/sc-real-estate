-- SC REAL ESTATE: migração compatível com as tabelas atualmente instaladas.
-- Não apaga nem recria tabelas.

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS interest text,
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consent_at timestamptz;

-- Preserva contactos antigos sem inventar interesse ou consentimento.
UPDATE public.leads
SET interest = COALESCE(NULLIF(interest, ''), 'Não especificado')
WHERE interest IS NULL OR interest = '';

ALTER TABLE public.leads
  ALTER COLUMN interest SET DEFAULT 'Não especificado',
  ALTER COLUMN interest SET NOT NULL;

-- A tabela instalada usa published; o JavaScript foi alinhado para esse nome.
UPDATE public.properties SET published = false WHERE published IS NULL;
ALTER TABLE public.properties ALTER COLUMN published SET DEFAULT false;

NOTIFY pgrst, 'reload schema';
