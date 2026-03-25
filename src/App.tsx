import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { TooltipProvider } from './components/ui/tooltip';
import 'react-toastify/dist/ReactToastify.css';
import { routes } from './router';

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        toastClassName="!bg-surface !text-text-primary !shadow-lg !border !border-border !rounded-lg"
      />
    </TooltipProvider>
  );
}
