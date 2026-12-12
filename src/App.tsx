import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import { experiments } from "./experiments/experiments";

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={
        <div role="status" className="grid min-h-screen place-items-center text-sm">
          Loading experiment…
        </div>
      }>
        <Routes>
          <Route path="/" element={<Home />} />
          {experiments.map(({ path, Component }) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
