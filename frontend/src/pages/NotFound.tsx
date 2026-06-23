import { FC } from "react";
import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/UI";

const NotFound: FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900 px-4">
    <div className="text-center max-w-md">
      <div className="text-8xl font-extrabold text-primary-600/20 dark:text-primary-400/20 mb-4">404</div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
        The page you're looking for doesn't exist or you don't have permission to access it.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link to="/">
          <Button>
            <Home className="h-4 w-4 mr-2" /> Go to Dashboard
          </Button>
        </Link>
        <Button variant="secondary" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
        </Button>
      </div>
    </div>
  </div>
);

export default NotFound;
