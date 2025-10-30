import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FinalResultsContent {
  filename: string;
  content: string;
}

export default function FinalResults() {
  const [email, setEmail] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: resultsData, isLoading } = useQuery<FinalResultsContent>({
    queryKey: ['/api/final-results'],
    queryFn: async () => {
      const response = await fetch('/api/final-results');
      if (response.status === 404) {
        return { filename: '', content: 'Результаты не найдены. Файл еще не создан.' };
      }
      if (!response.ok) {
        throw new Error('Failed to fetch final results');
      }
      return response.json();
    },
  });

  const clearAndCloseMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/clear-data');
    },
    onSuccess: () => {
      localStorage.removeItem('answer1');
      localStorage.removeItem('answer2');
      localStorage.removeItem('check1result1');
      localStorage.removeItem('check2result1');
      
      setLocation('/');
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось очистить данные",
        variant: "destructive",
      });
    },
  });

  const sendEmailMutation = useMutation({
    mutationFn: async (data: { email: string; content: string }) => {
      return await apiRequest('POST', '/api/send-email', data);
    },
    onSuccess: () => {
      toast({
        title: "Успешно",
        description: "Результаты отправлены на указанный адрес",
      });
      setEmail("");
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось отправить email",
        variant: "destructive",
      });
    },
  });

  const handleSendEmail = async () => {
    if (!email) {
      toast({
        title: "Ошибка",
        description: "Введите адрес электронной почты",
        variant: "destructive",
      });
      return;
    }

    if (!resultsData?.content) {
      toast({
        title: "Ошибка",
        description: "Нет результатов для отправки",
        variant: "destructive",
      });
      return;
    }

    sendEmailMutation.mutate({ 
      email, 
      content: resultsData.content 
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-final-results" />
          <p className="text-muted-foreground">Загрузка результатов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <div className="absolute inset-0 border-[6px] border-primary pointer-events-none" />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <h1 
          className="text-3xl md:text-4xl font-semibold text-primary mb-8 text-center"
          data-testid="heading-final-results"
        >
          Результаты проверки
        </h1>

        <div className="w-full max-w-4xl space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div 
                className="bg-muted/30 rounded-md p-6 whitespace-pre-wrap font-mono text-sm max-h-[400px] overflow-y-auto border"
                data-testid="text-final-results-content"
              >
                {resultsData?.content || "Нет результатов для отображения"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <p className="text-center text-muted-foreground">
                Переслать результаты на адрес электронной почты
              </p>
              <Input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
                data-testid="input-email"
              />
              <Button
                variant="default"
                size="lg"
                onClick={handleSendEmail}
                disabled={sendEmailMutation.isPending}
                className="w-full"
                data-testid="button-send-email"
              >
                {sendEmailMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Отправка...
                  </>
                ) : (
                  "Переслать"
                )}
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => clearAndCloseMutation.mutate()}
                disabled={clearAndCloseMutation.isPending}
                className="w-full"
                data-testid="button-close"
              >
                {clearAndCloseMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Загрузка...
                  </>
                ) : (
                  "Закрыть"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
