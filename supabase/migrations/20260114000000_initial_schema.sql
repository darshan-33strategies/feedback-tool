-- Feedback Tool Initial Schema Migration
-- Created: 2026-01-14
-- Description: Creates all tables for the Feedback Tool application

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('simple', 'advanced')),
  jsx_code TEXT,
  settings JSONB DEFAULT '{"requireEmail": false, "allowAnnotations": true}',
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Screens table
CREATE TABLE screens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Questions table
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('rating', 'choice', 'text')),
  text TEXT NOT NULL,
  required BOOLEAN DEFAULT true,
  screen_ref INTEGER,
  options TEXT[],
  scale INTEGER DEFAULT 5,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Responses table
CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  email TEXT,
  user_agent TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Annotations table
CREATE TABLE annotations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('comment', 'suggestion', 'issue', 'love')),
  screen_index INTEGER NOT NULL,
  x NUMERIC(5,2) NOT NULL CHECK (x >= 0 AND x <= 100),
  y NUMERIC(5,2) NOT NULL CHECK (y >= 0 AND y <= 100),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Answers table
CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for query performance
CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_screens_project ON screens(project_id);
CREATE INDEX idx_questions_project ON questions(project_id);
CREATE INDEX idx_responses_project ON responses(project_id);
CREATE INDEX idx_annotations_response ON annotations(response_id);
CREATE INDEX idx_answers_response ON answers(response_id);

-- Enable Row Level Security on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE screens ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE annotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Projects: Only owner can manage their projects
CREATE POLICY "projects_owner" ON projects
  FOR ALL USING (owner_id = auth.uid());

-- Screens: Owner can manage via project ownership
CREATE POLICY "screens_via_project" ON screens
  FOR ALL USING (
    project_id IN (SELECT id FROM projects WHERE owner_id = auth.uid())
  );

-- Questions: Owner can manage via project ownership
CREATE POLICY "questions_via_project" ON questions
  FOR ALL USING (
    project_id IN (SELECT id FROM projects WHERE owner_id = auth.uid())
  );

-- Public read access for testers (anonymous users viewing projects)
CREATE POLICY "projects_public_read" ON projects FOR SELECT USING (true);
CREATE POLICY "screens_public_read" ON screens FOR SELECT USING (true);
CREATE POLICY "questions_public_read" ON questions FOR SELECT USING (true);

-- Public insert access for testers submitting feedback
CREATE POLICY "responses_public_insert" ON responses FOR INSERT WITH CHECK (true);
CREATE POLICY "annotations_public_insert" ON annotations FOR INSERT WITH CHECK (true);
CREATE POLICY "answers_public_insert" ON answers FOR INSERT WITH CHECK (true);

-- Public read access for testers (needed to return inserted records)
CREATE POLICY "responses_public_select" ON responses FOR SELECT USING (true);
CREATE POLICY "annotations_public_select" ON annotations FOR SELECT USING (true);
CREATE POLICY "answers_public_select" ON answers FOR SELECT USING (true);

-- Owner can read responses for their projects
CREATE POLICY "responses_owner_read" ON responses FOR SELECT USING (
  project_id IN (SELECT id FROM projects WHERE owner_id = auth.uid())
);

-- Enable Realtime for live feedback updates
ALTER PUBLICATION supabase_realtime ADD TABLE responses;
