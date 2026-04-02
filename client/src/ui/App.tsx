import { Route, Routes } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { HomePage } from "./pages/HomePage";
import { TopicPage } from "./pages/TopicPage";
import { LessonPage } from "./pages/LessonPage";
import { Shell } from "./layout/Shell";
import { AuthProvider } from "./auth/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { QuizPage } from "./pages/QuizPage";

export function App() {
  return (
    <AuthProvider>
      <Shell>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/topics/:slug" element={<TopicPage />} />
            <Route path="/lessons/:topicSlug/:lessonSlug" element={<LessonPage />} />
            <Route path="/quizzes/:quizId" element={<QuizPage />} />
          </Routes>
        </AnimatePresence>
      </Shell>
    </AuthProvider>
  );
}

