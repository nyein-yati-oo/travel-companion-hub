import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";

const Goodbye = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <Logo size={80} className="mb-6" />
      <h1 className="text-3xl font-bold text-primary mb-3">Goodbye!</h1>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        Thank you for visiting Tour Agent. We hope to see you again soon!
      </p>
      <Button asChild variant="outline">
        <Link to="/">Back to Home</Link>
      </Button>
    </div>
  );
};

export default Goodbye;
