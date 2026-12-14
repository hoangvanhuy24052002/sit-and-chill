-- Rebrand display name "SIT&Chill" -> "Sit&Chill" (display text only; ids, slugs
-- and the store row are unchanged). Only touches a name still set to the old default.
update public.stores
set name = replace(name, 'SIT&Chill', 'Sit&Chill')
where name like '%SIT&Chill%';
