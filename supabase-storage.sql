-- Run once in Supabase > SQL Editor: creates the public 'cards' bucket for card photos.
-- (Or: Storage > New bucket > name 'cards' > turn Public ON.)
insert into storage.buckets (id, name, public)
values ('cards', 'cards', true)
on conflict (id) do update set public = true;
