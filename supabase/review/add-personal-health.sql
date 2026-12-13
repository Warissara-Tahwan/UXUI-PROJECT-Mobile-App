-- SAVE + RUN only if the columns are absent and after reviewing profile access.
-- Review SELECT for other users and the directory/consent functions first.
begin;
do $$ begin raise exception 'Review profiles access and existing columns before applying'; end; $$;

alter table public.profiles
  add column weight_kg numeric check (weight_kg > 0 and weight_kg < 'Infinity'::numeric),
  add column height_cm numeric check (height_cm > 0 and height_cm < 'Infinity'::numeric),
  add column bmi numeric generated always as (
    case when weight_kg > 0 and height_cm > 0
      then round(weight_kg / power(height_cm / 100, 2), 2)
    end
  ) stored;

commit;
