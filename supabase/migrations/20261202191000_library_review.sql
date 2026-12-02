-- Medical review of Library chapters. A chapter shows "Medically reviewed by Dr Jan" only while
-- reviewed_by is set. Any later change to its title, summary or body clears the review (unless the
-- same update records a new review), so edited or regenerated text is never shown as reviewed.

alter table public.library_articles
  add column reviewed_by text check (reviewed_by in ('dr-jan')),
  add column reviewed_at date;

-- Dr Jan confirmed on 2 December 2026 that they had reviewed every chapter published on the site.
update public.library_articles set reviewed_by = 'dr-jan', reviewed_at = date '2026-12-02' where status = 'published';

create or replace function private.library_review_reset()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.body is distinct from old.body or new.title is distinct from old.title or new.summary is distinct from old.summary)
     and new.reviewed_at is not distinct from old.reviewed_at
     and new.reviewed_by is not distinct from old.reviewed_by then
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  return new;
end;
$$;

create trigger library_review_reset
before update on public.library_articles
for each row execute function private.library_review_reset();
