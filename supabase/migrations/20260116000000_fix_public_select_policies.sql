-- Fix: Add public SELECT policies for tester feedback submission
-- Issue: Testers could INSERT but not SELECT their own records after insertion
-- This caused "Failed to submit feedback" errors because API routes use .select() after .insert()

-- Allow testers to read projects (needed to load test page)
CREATE POLICY "projects_public_read" ON projects FOR SELECT USING (true);

-- Allow testers to read responses (needed to return inserted record)
CREATE POLICY "responses_public_select" ON responses FOR SELECT USING (true);

-- Allow testers to read annotations (needed to return inserted record)
CREATE POLICY "annotations_public_select" ON annotations FOR SELECT USING (true);

-- Allow testers to read answers (needed to return inserted record)
CREATE POLICY "answers_public_select" ON answers FOR SELECT USING (true);