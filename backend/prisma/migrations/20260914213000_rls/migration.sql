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

-- DigestRun Policies
CREATE POLICY "Users can view their digest runs" 
ON "DigestRun" FOR SELECT USING (auth.uid()::text = user_id);

-- Job, RawJob, and Source (Authenticated Read-Only Policies)
CREATE POLICY "Authenticated users can view jobs" 
ON "Job" FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can view raw jobs" 
ON "RawJob" FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can view sources" 
ON "Source" FOR SELECT USING (auth.uid() IS NOT NULL);
