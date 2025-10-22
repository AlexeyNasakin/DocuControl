import { useLocation } from "wouter";
import LanguageSelector from "@/components/LanguageSelector";
import BackButton from "@/components/BackButton";
import ServiceCard from "@/components/ServiceCard";

export default function ServiceSelection() {
  const [, setLocation] = useLocation();

  const handleServiceClick = () => {
    console.log('Navigating to questions page');
    setLocation('/questions');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Border frame */}
      <div className="absolute inset-0 border-[6px] border-primary pointer-events-none" />
      
      {/* Header */}
      <header className="relative flex justify-end items-center p-6 md:p-8">
        <LanguageSelector activeLanguage="RU" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-24">
        <h1 
          className="text-3xl md:text-4xl font-semibold text-primary mb-12 text-center"
          data-testid="heading-service-selection"
        >
          Выбор услуги
        </h1>

        <div className="flex flex-col gap-4 w-full items-center">
          <ServiceCard 
            title="Право на временное проживание (воссоединение семьи)"
            onClick={handleServiceClick}
          />
          <ServiceCard isPlaceholder />
          <ServiceCard isPlaceholder />
        </div>
      </main>

      {/* Footer with back button */}
      <div className="absolute bottom-8 left-8">
        <BackButton />
      </div>
    </div>
  );
}
