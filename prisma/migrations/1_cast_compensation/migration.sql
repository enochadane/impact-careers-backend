ALTER TABLE "Job" ALTER COLUMN "compensation" TYPE "Compensation"
  USING CASE
    WHEN "compensation" = 'WEEKLY' THEN 'WEEKLY'::"Compensation"
    WHEN "compensation" = 'MONTHLY' THEN 'MONTHLY'::"Compensation"
    ELSE NULL
  END;
  