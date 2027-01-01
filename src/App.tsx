import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import Courses from "@/pages/Courses";
import Modules from "@/pages/Modules";
import ProgressPage from "@/pages/ProgressPage";
import PathPage from "@/pages/PathPage";
import Assessment from "@/pages/Assessment";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/courses" replace />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/modules" element={<Modules />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/path" element={<PathPage />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="*" element={<Navigate to="/courses" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
