import { createServerSupabaseClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { TesterView } from '@/components/tester/tester-view';
import { JSXTesterView } from '@/components/tester/jsx-tester-view';

// Database types (snake_case from Supabase)
interface DBScreen {
  id: string;
  project_id: string;
  name: string;
  image_url: string;
  order_index: number;
  created_at: string;
}

interface DBQuestion {
  id: string;
  project_id: string;
  type: 'rating' | 'choice' | 'text';
  text: string;
  required: boolean;
  screen_ref?: number;
  options?: string[];
  scale?: number;
  order_index: number;
  created_at: string;
}

interface DBProject {
  id: string;
  name: string;
  mode: 'simple' | 'advanced';
  jsx_code?: string;
  settings: {
    requireEmail: boolean;
    allowAnnotations: boolean;
  };
  screens: DBScreen[];
  questions: DBQuestion[];
}

export default async function TesterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  // Fetch project with screens, questions, mode, and jsx_code (public access)
  const { data: project } = await supabase
    .from('projects')
    .select(`
      id,
      name,
      mode,
      jsx_code,
      settings,
      screens (*),
      questions (*)
    `)
    .eq('id', id)
    .single();

  if (!project) {
    notFound();
  }

  // Type assertion after validation
  const typedProject = project as unknown as DBProject;

  // Check if project has content based on mode
  const isAdvancedMode = typedProject.mode === 'advanced';

  if (isAdvancedMode) {
    // For advanced mode, need jsx_code
    if (!typedProject.jsx_code) {
      notFound();
    }
  } else {
    // For simple mode, need screens
    if (!typedProject.screens?.length) {
      notFound();
    }
  }

  // Sort questions by order_index
  const questions = (typedProject.questions || []).sort((a, b) => a.order_index - b.order_index);

  // Transform questions to camelCase for components
  const transformedQuestions = questions.map((q) => ({
    id: q.id,
    projectId: q.project_id,
    type: q.type,
    text: q.text,
    required: q.required,
    screenRef: q.screen_ref,
    options: q.options,
    scale: q.scale,
    orderIndex: q.order_index,
    createdAt: new Date(q.created_at),
  }));

  // For advanced mode, render JSX tester view
  if (isAdvancedMode) {
    return (
      <JSXTesterView
        projectId={typedProject.id}
        projectName={typedProject.name}
        settings={typedProject.settings}
        jsxCode={typedProject.jsx_code!}
        questions={transformedQuestions}
      />
    );
  }

  // For simple mode, render regular tester view with screens
  const screens = typedProject.screens.sort((a, b) => a.order_index - b.order_index);

  const transformedScreens = screens.map((s) => ({
    id: s.id,
    projectId: s.project_id,
    name: s.name,
    imageUrl: s.image_url,
    orderIndex: s.order_index,
    createdAt: new Date(s.created_at),
  }));

  return (
    <TesterView
      projectId={typedProject.id}
      projectName={typedProject.name}
      settings={typedProject.settings}
      screens={transformedScreens}
      questions={transformedQuestions}
    />
  );
}