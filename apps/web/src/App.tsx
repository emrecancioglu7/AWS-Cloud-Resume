import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { listPages } from "./data/listPages";
import { articleList } from "./data/articles";
import { usePageStats } from "./hooks/usePageStats";
import { ArticleList } from "./pages/ArticleList";
import { ArticleRoute } from "./pages/articleRoute";
import { Home } from "./pages/Home";
import { ListPage } from "./pages/ListPage";
import { NotFound } from "./pages/NotFound";
import { Project } from "./pages/Project";
import { Publication } from "./pages/Publication";
import { Service } from "./pages/Service";

const AdminApp = lazy(() => import("./pages/admin/AdminApp"));
// Not in the prerendered pages
const Chat = import.meta.env.SSR ? null : lazy(() => import("./chat/Chat"));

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

const articleListPage: ReactNode = (
  <Layout>
    <ArticleList />
  </Layout>
);

const articlePage: ReactNode = (
  <Layout>
    <ArticleRoute />
  </Layout>
);

export default function App() {
  usePageStats();
  return (
    <>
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
        {[articleList.en.path, articleList.tr.path].flatMap((path) => [
          <Route key={path} path={path} element={articleListPage} />,
          <Route key={`${path}/:slug`} path={`${path}/:slug`} element={articlePage} />,
        ])}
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
      {Chat && (
        <Suspense fallback={null}>
          <Chat />
        </Suspense>
      )}
    </>
  );
}
