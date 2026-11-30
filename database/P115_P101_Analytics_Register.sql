-- P115 → P101 centralized analytics registration
-- Execute ONLY by an authorized P101 platform administrator in the P101 central Supabase project.
-- Canonical origin for the current GitHub Pages deployment: https://bagilu.github.io
insert into p101_analytics."TblP101AnalyticsProjects"
    (project_code, canonical_origin, enabled)
values
    ('P115', 'https://bagilu.github.io', true)
on conflict (project_code)
do update set
    canonical_origin = excluded.canonical_origin,
    enabled = excluded.enabled;

-- Read-only verification
select project_code, canonical_origin, enabled
from p101_analytics."TblP101AnalyticsProjects"
where project_code = 'P115';
