import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface Question {
  id: string;
  text: string;
}

export default function Questions() {
  const [, setLocation] = useLocation();
  const [answers, setAnswers] = useState<Record<string, string>>({
    q1: "",
    q2: "",
    q3: ""
  });

  const questions: Question[] = [
    { id: "q1", text: "Введите вашу фамилию латиницей (как в паспорте), нажмите Enter" },
    { id: "q2", text: "Имеете ли Вы действующий ВНЖ? (введите Да или Нет, нажмите Enter)" },
    { id: "q3", text: "" },
  ];

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleKeyPress = (questionId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const answer = answers[questionId];
      console.log(`Question ${questionId} answered: ${answer}`);
      
      if (questionId === 'q1') {
        localStorage.setItem('answer1', answer);
        console.log('Saved to answer1:', answer);
      } else if (questionId === 'q2') {
        localStorage.setItem('answer2', answer);
        console.log('Saved to answer2:', answer);
      }
    }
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
              className={`w-full h-20 rounded-xl border-2 border-border bg-background px-6 flex items-center ${
                !question.text ? 'opacity-40' : ''
              }`}
              data-testid={`question-${index + 1}`}
            >
              {question.text ? (
                <Input
                  value={answers[question.id]}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  onKeyPress={(e) => handleKeyPress(question.id, e)}
                  placeholder={question.text}
                  className="border-0 text-base md:text-lg h-full focus-visible:ring-0 focus-visible:ring-offset-0 text-center placeholder:text-foreground/80"
                  data-testid={`input-${question.id}`}
                />
              ) : null}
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
