import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  return (
    <Button
      variant="outline"
      size="icon"
      className="min-h-12 min-w-12"
      data-testid="button-back"
      onClick={() => console.log('Back button clicked (decorative)')}
    >
      <ArrowLeft className="h-6 w-6" />
    </Button>
  );
}
