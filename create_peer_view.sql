DROP MATERIALIZED VIEW IF EXISTS weekly_peer_rankings;
CREATE MATERIALIZED VIEW weekly_peer_rankings AS
WITH user_cohorts AS (
  SELECT
    u.id as user_id,
    COALESCE(u."targetExam", 'general') || '_' || TO_CHAR(u."createdAt", 'YYYY_MM') as cohort_id,
    ups."overallAccuracy",
    ups."momentumScore"
  FROM "User" u
  JOIN user_performance_snapshots ups ON u.id = ups."userId"
  WHERE ups."snapshotDate" >= CURRENT_DATE - INTERVAL '7 days'
),
ranked AS (
  SELECT
    user_id,
    cohort_id,
    "overallAccuracy",
    PERCENT_RANK() OVER (
      PARTITION BY cohort_id
      ORDER BY "overallAccuracy" ASC
    ) as percentile_rank
  FROM user_cohorts
)
SELECT * FROM ranked;

CREATE UNIQUE INDEX idx_weekly_peer_rankings_user_id ON weekly_peer_rankings(user_id);
