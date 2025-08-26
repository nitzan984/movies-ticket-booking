import { AlertCircle } from "lucide-react";

interface DisplayErrorProps {
  message?: string;
}

const DisplayError: React.FC<DisplayErrorProps> = ({ message }) => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <AlertCircle className="w-12 h-12 text-destructive mb-4" />
      <h2 className="text-xl font-semibold mb-2">Error</h2>
      <p className="text-muted-foreground">{message || "An unexpected error occurred."}</p>
    </div>
  );
};

export default DisplayError;
