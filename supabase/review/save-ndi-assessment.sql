-- SAVE + RUN only if inspection confirms this exact signature is absent.
-- Review authenticated SELECT/INSERT grants and ownership RLS before installing.
begin;

create function public.save_ndi_assessment(p_answers smallint[])
returns public.ndi_assessments
language plpgsql
security invoker
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  score smallint;
  level_name text;
  saved public.ndi_assessments;
  saved_answers integer;
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if array_ndims(p_answers) is distinct from 1
    or cardinality(p_answers) is distinct from 10
    or array_lower(p_answers, 1) is distinct from 1
    or exists (select 1 from unnest(p_answers) as entry(value)
               where value is null or value not between 0 and 5)
  then
    raise exception 'Expected exactly ten NDI answers between zero and five' using errcode = '22023';
  end if;

  select sum(entry.value)::smallint into score from unnest(p_answers) as entry(value);
  level_name := case
    when score <= 4 then 'ไม่มีความบกพร่องของคอ'
    when score <= 14 then 'ความบกพร่องของคอระดับเล็กน้อย'
    when score <= 24 then 'ความบกพร่องของคอระดับปานกลาง'
    when score <= 34 then 'ความบกพร่องของคอระดับมาก'
    else 'ความบกพร่องของคอระดับรุนแรง'
  end;

  insert into public.ndi_assessments (user_id, total_score, interpretation)
  values (owner_id, score, level_name)
  returning * into strict saved;

  insert into public.ndi_answers (assessment_id, question_no, answer_score)
  select saved.id, entry.position::smallint, entry.value
  from unnest(p_answers) with ordinality as entry(value, position);
  get diagnostics saved_answers = row_count;
  if saved_answers <> 10 then
    raise exception 'NDI answer count did not match the assessment';
  end if;
  return saved;
end;
$$;

revoke execute on function public.save_ndi_assessment(smallint[]) from public, anon;
grant execute on function public.save_ndi_assessment(smallint[]) to authenticated;

commit;
