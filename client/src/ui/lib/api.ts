// По умолчанию ходим в тот же origin (через Vite proxy "/api" -> backend).
const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export type Topic = {
  id: string;
  slug: string;
  title: string;
  order: number;
  topicNumber: number;
  quizId: string | null;
  quizTitle: string | null;
};
export type Lesson = { id: string; slug: string; title: string; order: number };
export type Quiz = { id: string; title: string; description: string | null };
export type AuthUser = { id: string; email: string; role: "ADMIN" | "STUDENT" };
export type QuizQuestion = {
  id: string;
  prompt: string;
  order: number;
  options: { id: string; text: string; order: number }[];
};
export type QuizResult = { quizId: string; bestScore: number; maxScore: number; perfect: boolean };
export type AdminTopic = {
  id: string;
  slug: string;
  title: string;
  order: number;
  created_at: string;
  updated_at: string;
};
export type AdminLessonDraft = {
  id?: string;
  title: string;
  contentMd: string;
};

async function apiFetch(input: string, init?: RequestInit) {
  const res = await fetch(`${API_BASE}${input}`, {
    ...init,
    credentials: "include"
  });
  return res;
}

export async function getTopics(): Promise<Topic[]> {
  const res = await apiFetch(`/api/topics`);
  if (!res.ok) throw new Error("Failed to load topics");
  const data = (await res.json()) as {
    topics: Array<{
      id: string;
      slug: string;
      title: string;
      order: number;
      topic_number: number;
      quiz_id: string | null;
      quiz_title: string | null;
    }>;
  };
  return data.topics.map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    order: t.order,
    topicNumber: t.topic_number,
    quizId: t.quiz_id,
    quizTitle: t.quiz_title
  }));
}

export async function getTopic(slug: string): Promise<{
  id: string;
  slug: string;
  title: string;
  order: number;
  topicNumber: number;
  lessons: Lesson[];
  quizzes: Quiz[];
}> {
  const res = await apiFetch(`/api/topics/${slug}`);
  if (!res.ok) throw new Error("Failed to load topic");
  const data = (await res.json()) as {
    topic: {
      id: string;
      slug: string;
      title: string;
      order: number;
      topic_number: number;
      lessons: Lesson[];
      quizzes: Quiz[];
    };
  };
  const t = data.topic;
  return {
    id: t.id,
    slug: t.slug,
    title: t.title,
    order: t.order,
    topicNumber: t.topic_number,
    lessons: t.lessons,
    quizzes: t.quizzes
  };
}

export async function getLesson(topicSlug: string, lessonSlug: string): Promise<{
  id: string;
  slug: string;
  title: string;
  contentMd: string;
  order: number;
}> {
  const res = await apiFetch(`/api/lessons/${topicSlug}/${lessonSlug}`);
  if (!res.ok) throw new Error("Failed to load lesson");
  const data = (await res.json()) as {
    lesson: { id: string; slug: string; title: string; contentMd: string; order: number };
  };
  return data.lesson;
}

export async function register(email: string, password: string): Promise<AuthUser> {
  const res = await apiFetch(`/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Register failed");
  return (JSON.parse(text) as { user: AuthUser }).user;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await apiFetch(`/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Login failed");
  return (JSON.parse(text) as { user: AuthUser }).user;
}

export async function me(): Promise<AuthUser | null> {
  const res = await apiFetch(`/api/auth/me`);
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("Failed to load session");
  const data = (await res.json()) as { user: AuthUser };
  return data.user;
}

export async function logout(): Promise<void> {
  await apiFetch(`/api/auth/logout`, { method: "POST" });
}

export async function getQuiz(quizId: string): Promise<{
  id: string;
  title: string;
  description: string | null;
  questions: QuizQuestion[];
}> {
  const res = await apiFetch(`/api/quizzes/${quizId}`);
  if (!res.ok) throw new Error("Failed to load quiz");
  return (await res.json()) as {
    id: string;
    title: string;
    description: string | null;
    questions: QuizQuestion[];
  };
}

export async function submitQuiz(
  quizId: string,
  answers: { questionId: string; answerOptionId: string }[]
): Promise<{ score: number; maxScore: number }> {
  const res = await apiFetch(`/api/quizzes/${quizId}/submit`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ answers })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Submit failed");
  return JSON.parse(text) as { score: number; maxScore: number };
}

export async function getMyQuizStatus(quizId: string): Promise<{
  bestScore: number;
  maxScore: number;
  perfect: boolean;
  attemptsCount: number;
}> {
  const res = await apiFetch(`/api/quizzes/${quizId}/my-status`);
  if (res.status === 401) return { bestScore: 0, maxScore: 0, perfect: false, attemptsCount: 0 };
  if (!res.ok) throw new Error("Failed to load quiz status");
  return (await res.json()) as {
    bestScore: number;
    maxScore: number;
    perfect: boolean;
    attemptsCount: number;
  };
}

export async function getMyQuizResults(): Promise<QuizResult[]> {
  const res = await apiFetch(`/api/me/quiz-results`);
  if (res.status === 401) return [];
  if (!res.ok) throw new Error("Failed to load results");
  const data = (await res.json()) as { results: QuizResult[] };
  return data.results;
}

export async function adminGetTopics(): Promise<AdminTopic[]> {
  const res = await apiFetch(`/api/admin/topics`);
  if (res.status === 401 || res.status === 403) throw new Error("Forbidden");
  if (!res.ok) throw new Error("Failed to load admin topics");
  const data = (await res.json()) as { topics: AdminTopic[] };
  return data.topics;
}

export async function adminCreateTopic(input: {
  slug: string;
  title: string;
  order?: number;
}): Promise<{ id: string; slug: string; title: string; order: number }> {
  const res = await apiFetch(`/api/admin/topics`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Create topic failed");
  return (JSON.parse(text) as { topic: { id: string; slug: string; title: string; order: number } }).topic;
}

export async function adminUpdateTopic(
  topicId: string,
  input: { slug?: string; title?: string; order?: number }
): Promise<{ id: string; slug: string; title: string; order: number }> {
  const res = await apiFetch(`/api/admin/topics/${topicId}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Update topic failed");
  return (JSON.parse(text) as { topic: { id: string; slug: string; title: string; order: number } }).topic;
}

export async function adminDeleteTopic(topicId: string): Promise<void> {
  const res = await apiFetch(`/api/admin/topics/${topicId}`, { method: "DELETE" });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Delete topic failed");
}

export async function adminCreateTopicWithLessons(input: {
  title: string;
  lessons: Array<{ title: string; contentMd: string }>;
}): Promise<{ topic: { id: string; slug: string; title: string; order: number }; lessons: unknown[] }> {
  const res = await apiFetch(`/api/admin/topics`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: input.title,
      lessons: input.lessons.map((l, idx) => ({
        title: l.title,
        contentMd: l.contentMd,
        order: idx + 1
      }))
    })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Create topic failed");
  return JSON.parse(text) as { topic: { id: string; slug: string; title: string; order: number }; lessons: unknown[] };
}

export async function adminGetTopicFullBySlug(slug: string): Promise<{
  topic: { id: string; slug: string; title: string; order: number };
  lessons: Array<{ id: string; slug: string; title: string; contentMd: string; order: number; isPublic: boolean }>;
}> {
  const res = await apiFetch(`/api/admin/topics/by-slug/${slug}`);
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Failed to load topic");
  return JSON.parse(text) as {
    topic: { id: string; slug: string; title: string; order: number };
    lessons: Array<{ id: string; slug: string; title: string; contentMd: string; order: number; isPublic: boolean }>;
  };
}

export async function adminSaveTopicFull(
  topicId: string,
  input: {
    title: string;
    lessons: Array<{ id?: string; title: string; contentMd: string; order: number; isPublic?: boolean }>;
  }
): Promise<{
  topic: { id: string; slug: string; title: string; order: number };
  lessons: Array<{ id: string; slug: string; title: string; contentMd: string; order: number; isPublic: boolean }>;
}> {
  const res = await apiFetch(`/api/admin/topics/${topicId}/full`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: input.title,
      lessons: input.lessons
    })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Save failed");
  return JSON.parse(text) as {
    topic: { id: string; slug: string; title: string; order: number };
    lessons: Array<{ id: string; slug: string; title: string; contentMd: string; order: number; isPublic: boolean }>;
  };
}

export type AdminQuizDraft = {
  title: string;
  description: string;
  questions: Array<{
    prompt: string;
    options: Array<{ text: string; isCorrect: boolean }>;
  }>;
};

export async function adminGetTopicQuiz(topicId: string): Promise<{
  quiz:
    | null
    | {
        id: string;
        title: string;
        description: string | null;
        isPublished: boolean;
        questions: Array<{
          id: string;
          prompt: string;
          order: number;
          options: Array<{ id: string; text: string; order: number; isCorrect: boolean }>;
        }>;
      };
}> {
  const res = await apiFetch(`/api/admin/topics/${topicId}/quiz`);
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Failed to load quiz");
  return JSON.parse(text) as {
    quiz:
      | null
      | {
          id: string;
          title: string;
          description: string | null;
          isPublished: boolean;
          questions: Array<{
            id: string;
            prompt: string;
            order: number;
            options: Array<{ id: string; text: string; order: number; isCorrect: boolean }>;
          }>;
        };
  };
}

export async function adminSaveTopicQuiz(topicId: string, quiz: AdminQuizDraft): Promise<void> {
  const res = await apiFetch(`/api/admin/topics/${topicId}/quiz`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: quiz.title,
      description: quiz.description || null,
      questions: quiz.questions
    })
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || "Save quiz failed");
}

