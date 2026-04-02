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

