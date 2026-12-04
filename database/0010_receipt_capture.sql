-- Captura privada de comprovantes e revisão antes do lançamento.
create table if not exists public.receipt_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 15728640),
  sha256 text not null,
  extracted_data jsonb not null default '{}'::jsonb,
  extraction_text text,
  status text not null default 'review' check (status in ('review','confirmed','rejected')),
  transaction_id bigint references public.financial_transactions(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, sha256)
);
create index if not exists receipt_documents_user_status_created_idx
  on public.receipt_documents(user_id, status, created_at desc);
alter table public.receipt_documents enable row level security;
drop policy if exists receipt_documents_own on public.receipt_documents;
create policy receipt_documents_own on public.receipt_documents
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.receipt_documents to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('financial-receipts','financial-receipts',false,15728640,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=15728640,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists financial_receipts_select_own on storage.objects;
create policy financial_receipts_select_own on storage.objects
  for select to authenticated using (bucket_id='financial-receipts' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists financial_receipts_insert_own on storage.objects;
create policy financial_receipts_insert_own on storage.objects
  for insert to authenticated with check (bucket_id='financial-receipts' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists financial_receipts_delete_own on storage.objects;
create policy financial_receipts_delete_own on storage.objects
  for delete to authenticated using (bucket_id='financial-receipts' and (storage.foldername(name))[1]=(select auth.uid())::text);
