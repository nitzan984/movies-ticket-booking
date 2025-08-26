import { Loader } from "lucide-react";

interface LoadingProps {
    message?: string;
}
const Loading: React.FC<LoadingProps> = ({ message }) => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <Loader className="animate-spin " size={48}  />
      {message && <p className="mt-4 text-center text-3xl">{message}</p>}
    </div>
  );
};

export default Loading;
