import { Toaster } from "react-hot-toast";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { ThemeProvider } from "./context/ThemeContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#18143a",
              color: "#f8fafc",
              border: "1px solid rgba(129, 140, 248, 0.25)",
            },
          }}
        />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
