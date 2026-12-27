import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { listPages } from "./data/listPages";
import { articleList } from "./data/articles";
import { usePageStats } from "./hooks/usePageStats";
import { Article, ArticleList } from "./pages/Article";
import { Home } from "./pages/Home";
import { ListPage } from "./pages/ListPage";
import { NotFound } from "./pages/NotFound";
import { Project } from "./pages/Project";
import { Publication } from "./pages/Publication";
import { Service } from "./pages/Service";

const AdminApp = lazy(() => import("./pages/admin/AdminApp"));

const homePage: ReactNode = (
  <Layout>
    <Home />
  </Layout>
);

const servicePage: ReactNode = (
  <Layout>
    <Service />
  </Layout>
);

const projectPage: ReactNode = (
  <Layout>
    <Project />
  </Layout>
);

const listPageElement: ReactNode = (
  <Layout>
    <ListPage />
  </Layout>
);

export default function App() {
  usePageStats();
  return (
    <Routes>
      {/* "/" is English, "/tr" Turkish — LanguageProvider reads the language from the path. */}
      <Route path="/" element={homePage} />
      <Route path="/tr" element={homePage} />
      {listPages.flatMap(({ en, tr }) => [en.path, tr.path]).map((path) => (
        <Route key={path} path={path} element={listPageElement} />
      ))}
      <Route path="/projects/:slug" element={projectPage} />
      <Route path="/tr/projeler/:slug" element={projectPage} />
      <Route path="/services/:slug" element={servicePage} />
      <Route path="/tr/hizmetler/:slug" element={servicePage} />
      <Route
        path={articleList.path}
        element={
          <Layout>
            <ArticleList />
          </Layout>
        }
      />
      <Route
        path={`${articleList.path}/:slug`}
        element={
          <Layout>
            <Article />
          </Layout>
        }
      />
      <Route
        path="/publications/:slug"
        element={
          <Layout>
            <Publication />
          </Layout>
        }
      />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route
        path="*"
        element={
          <Layout>
            <NotFound />
          </Layout>
        }
      />
    </Routes>
  );
}
