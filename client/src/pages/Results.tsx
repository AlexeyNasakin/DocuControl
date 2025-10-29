import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, AlertCircle, ArrowRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface OcrResult {
  filename: string;
  basename: string;
}

interface OcrContent {
  filename: string;
  content: string;
  exists: boolean;
}

export default function Results() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: resultsData, isLoading: isLoadingList } = useQuery<{ results: OcrResult[] }>({
    queryKey: ['/api/ocr-results'],
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/clear-data');
    },
    onSuccess: () => {
      localStorage.removeItem('answer1');
      localStorage.removeItem('answer2');
      localStorage.removeItem('check1result1');
      localStorage.removeItem('check2result1');
      
      queryClient.invalidateQueries({ queryKey: ['/api/ocr-results'] });
      setSelectedFile(null);
      
      toast({
        title: "Данные удалены",
        description: "Все файлы и ответы успешно очищены",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось удалить данные",
        variant: "destructive",
      });
    },
  });

  const { data: contentData, isLoading: isLoadingContent } = useQuery<OcrContent>({
    queryKey: ['/api/ocr-results', selectedFile],
    queryFn: async ({ queryKey }) => {
      const [, filename] = queryKey;
      if (!filename) {
        throw new Error('No file selected');
      }
      const response = await fetch(`/api/ocr-results/${filename}`);
      if (!response.ok) {
        throw new Error('Failed to fetch OCR content');
      }
      return response.json();
    },
    enabled: !!selectedFile,
  });

  if (isLoadingList) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-results" />
          <p className="text-muted-foreground">Загрузка результатов...</p>
        </div>
      </div>
    );
  }

  const results = resultsData?.results || [];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-results-title">
            Результаты OCR
          </h1>
          <p className="text-muted-foreground">
            Просмотр результатов OCR обработки загруженных документов
          </p>
        </div>

        {results.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
              <AlertCircle className="w-12 h-12 text-muted-foreground" />
              <p className="text-muted-foreground text-center" data-testid="text-no-results">
                Нет результатов OCR обработки.<br />
                Загрузите документы для получения результатов.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 flex flex-col gap-4">
              <Card className="flex-shrink-0">
                <CardHeader>
                  <CardTitle className="text-lg">Обработанные документы</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
                  {results.map((result) => (
                    <Button
                      key={result.filename}
                      variant={selectedFile === result.basename ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => setSelectedFile(result.basename)}
                      data-testid={`button-select-${result.basename}`}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      <span className="truncate">{result.basename}</span>
                    </Button>
                  ))}
                </CardContent>
              </Card>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="destructive"
                  size="icon"
                  className="min-h-12 min-w-12"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-data"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Trash2 className="h-6 w-6" />
                  )}
                </Button>
                <Button
                  variant="default"
                  size="icon"
                  className="min-h-12 min-w-12"
                  onClick={() => setLocation('/verification')}
                  data-testid="button-next-verification"
                >
                  <ArrowRight className="h-6 w-6" />
                </Button>
              </div>
            </div>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedFile ? "Результат OCR" : "Выберите документ"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedFile ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <FileText className="w-12 h-12 mb-4" />
                    <p>Выберите документ из списка для просмотра результатов</p>
                  </div>
                ) : isLoadingContent ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : contentData ? (
                  <Tabs defaultValue="formatted" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="formatted" data-testid="tab-formatted">
                        Форматированный
                      </TabsTrigger>
                      <TabsTrigger value="raw" data-testid="tab-raw">
                        Сырой текст
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="formatted" className="mt-4">
                      <div 
                        className="bg-muted/30 rounded-md p-4 whitespace-pre-wrap font-mono text-sm max-h-[600px] overflow-y-auto"
                        data-testid="text-ocr-formatted"
                      >
                        {contentData.content}
                      </div>
                    </TabsContent>
                    <TabsContent value="raw" className="mt-4">
                      <textarea
                        readOnly
                        value={contentData.content}
                        className="w-full h-[600px] bg-muted/30 rounded-md p-4 font-mono text-sm resize-none focus:outline-none"
                        data-testid="textarea-ocr-raw"
                      />
                    </TabsContent>
                  </Tabs>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-destructive">
                    <AlertCircle className="w-12 h-12 mb-4" />
                    <p>Ошибка загрузки результатов</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
