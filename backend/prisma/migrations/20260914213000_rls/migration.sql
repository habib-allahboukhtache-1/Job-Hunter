-- Enable RLS on all tables
ALTER TABLE "UserProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserJobStatus" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DigestRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Job" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RawJob" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Source" ENABLE ROW LEVEL SECURITY;

-- User Profile Policies
CREATE POLICY "Users can manage their own profile" 
ON "UserProfile" FOR ALL USING (auth.uid()::text = id);

-- UserJobStatus Policies
CREATE POLICY "Users can manage their own job status" 
ON "UserJobStatus" FOR ALL USING (auth.uid()::text = user_id);