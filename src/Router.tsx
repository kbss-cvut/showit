import React, { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Route,
  Switch,
  useLocation,
  useHistory,
} from "react-router-dom";
import Layout from "./Layout";
import ScrollToTop from "./ScrollToTop";
import Loader from "./components/Loader";
import { APP_CONTEXT } from "./app/variables";
import { useAppPlugins } from "./plugin/PluginRegistry";

const HeroSection = lazy(() => import("./components/HeroSection"));
const SearchPage = lazy(() => import("./components/search/SearchPage"));
const ErrorPage = lazy(() => import("./components/ErrorPage"));
const DisambiguationPage = lazy(
  () => import("./components/search/DisambiguationPage")
);
const TermPage = lazy(() => import("./components/terms/TermPage"));
const VocabularyPage = lazy(
  () => import("./components/vocabularies/VocabularyPage")
);
const VocabulariesPage = lazy(
  () => import("./components/vocabularies/VocabulariesPage")
);

const InitialLocationFix: React.FC = () => {
  // This is a workaround for a bug in React Router that does not work well
  // with a basename on initial load
  // See https://github.com/remix-run/react-router/issues/6536
  const location = useLocation();
  const history = useHistory();
  // The replace should happen only once since we strip it only if it contains something more than /
  if (APP_CONTEXT.length > 1 && location.pathname.startsWith(APP_CONTEXT)) {
    history.replace({
      pathname: location.pathname.substring(APP_CONTEXT.length),
      search: location.search,
    });
  }
  return null;
};

const Router: React.FC = () => {
  const plugins = useAppPlugins();
  return (
    <BrowserRouter basename={APP_CONTEXT}>
      <InitialLocationFix />
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<Loader />}>
          <Switch>
            <Route exact path="/pojem">
              <TermPage />
            </Route>
            <Route exact path="/slovnik">
              <VocabularyPage />
            </Route>
            <Route exact path="/slovniky">
              <VocabulariesPage />
            </Route>
            <Route exact path="/rozcestnik">
              <DisambiguationPage />
            </Route>
            <Route exact path="/hledat">
              <SearchPage />
            </Route>
            <Route exact path="/">
              <HeroSection />
            </Route>
            <Route>
              <ErrorPage />
            </Route>
          </Switch>
        </Suspense>
      </Layout>
      {plugins.map(({ id, Component }) => (
        <Component key={id} />
      ))}
    </BrowserRouter>
  );
};

export default Router;
