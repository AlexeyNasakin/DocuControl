import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LanguageSelector from "@/components/LanguageSelector";

interface Question {
  id: string;
  text: string;
}

export default function Questions() {
  const [, setLocation] = useLocation();
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const questions: Question[] = [
    { id: "q1", text: "Являетесь ли Вы собственником жилья в Молдове?" },
    { id: "q2", text: "Имеете ли Вы действующий ВНЖ?" },
    { id: "q3", text: "" }, // Placeholder question
  ];

  const handleAnswer = (questionId: string, answer: boolean) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    console.log(`Question ${questionId} answered: ${answer ? 'ДА' : 'НЕТ'}`);
  };

  const handleBack = () => {
    setLocation('/');
  };

  const handleNext = () => {
    console.log('Navigating to document scanning');
    setLocation('/scanning');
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
          data-testid="heading-questions"
        >
          Ответы на вопросы
        </h1>

        <div className="flex flex-col gap-6 w-full max-w-3xl">
          {questions.map((question, index) => (
            <div 
              key={question.id}
              className="flex flex-col sm:flex-row items-center gap-4"
            >
              <div 
                className={`flex-1 h-20 rounded-xl border-2 border-border bg-background px-6 flex items-center justify-center ${
                  !question.text ? 'opacity-40' : ''
                }`}
                data-testid={`question-${index + 1}`}
              >
                {question.text && (
                  <p className="text-foreground text-center text-base md:text-lg">
                    {question.text}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant={answers[question.id] === true ? "default" : "outline"}
                  className="min-w-[80px] h-12 font-medium text-base uppercase"
                  onClick={() => handleAnswer(question.id, true)}
                  disabled={!question.text}
                  data-testid={`button-yes-${question.id}`}
                >
                  ДА
                </Button>
                <Button
                  variant={answers[question.id] === false ? "default" : "outline"}
                  className="min-w-[80px] h-12 font-medium text-base uppercase"
                  onClick={() => handleAnswer(question.id, false)}
                  disabled={!question.text}
                  data-testid={`button-no-${question.id}`}
                >
                  НЕТ
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer with navigation buttons */}
      <div className="absolute bottom-8 left-8 right-8 flex justify-between">
        <Button
          variant="outline"
          size="icon"
          className="min-h-12 min-w-12"
          onClick={handleBack}
          data-testid="button-back"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="min-h-12 min-w-12"
          onClick={handleNext}
          data-testid="button-next"
        >
          <ArrowRight className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
