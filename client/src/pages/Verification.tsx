import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface OcrResult {
  filename: string;
  basename: string;
}

interface OcrContent {
  filename: string;
  content: string;
  exists: boolean;
}

interface MRZData {
  surname: string;
  expiryDate: string;
  expiryDateFormatted: string;
}

interface VerificationResults {
  surnameCheck: {
    passed: boolean;
    message: string;
    answer1: string;
    surname1: string;
  };
  expiryCheck: {
    passed: boolean;
    message: string;
    expiryDate: string;
    currentDate: string;
  };
}

export default function Verification() {
  const [mrzData, setMrzData] = useState<MRZData | null>(null);
  const [verificationResults, setVerificationResults] = useState<VerificationResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  const { data: resultsData, isLoading: isLoadingList } = useQuery<{ results: OcrResult[] }>({
    queryKey: ['/api/ocr-results'],
  });

  const generateFinalResultsMutation = useMutation({
    mutationFn: async (data: { check1result1: string; check2result1: string }) => {
      return await apiRequest('POST', '/api/generate-final-results', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/final-results'] });
      setLocation('/final-results');
    },
  });

  const firstFile = resultsData?.results?.[0]?.basename || null;

  const { data: contentData, isLoading: isLoadingContent } = useQuery<OcrContent>({
    queryKey: ['/api/ocr-results', firstFile],
    queryFn: async ({ queryKey }) => {
      const [, filename] = queryKey;
      if (!filename) {
        throw new Error('No file available');
      }
      const response = await fetch(`/api/ocr-results/${filename}`);
      if (!response.ok) {
        throw new Error('Failed to fetch OCR content');
      }
      return response.json();
    },
    enabled: !!firstFile,
  });

  useEffect(() => {
    if (!contentData?.content) return;

    try {
      const lines = contentData.content.split('\n');
      
      let mrzLine1 = '';
      let mrzLine2 = '';
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith('P') && line.includes('<')) {
          mrzLine1 = line;
          if (i + 1 < lines.length) {
            mrzLine2 = lines[i + 1].trim();
          }
          break;
        }
      }

      if (!mrzLine1 || !mrzLine2) {
        setError('Не найдена машиночитаемая зона (MRZ) в документе');
        return;
      }

      console.log('MRZ Line 1:', mrzLine1);
      console.log('MRZ Line 2:', mrzLine2);

      const surnameStart = 5;
      const surnameEnd = mrzLine1.indexOf('<<', surnameStart);
      const surname1 = surnameEnd > surnameStart 
        ? mrzLine1.substring(surnameStart, surnameEnd)
        : '';

      const expiryDateRaw = mrzLine2.substring(21, 27);
      
      const yy = expiryDateRaw.substring(0, 2);
      const mm = expiryDateRaw.substring(2, 4);
      const dd = expiryDateRaw.substring(4, 6);
      
      const year = parseInt(yy) < 50 ? 2000 + parseInt(yy) : 1900 + parseInt(yy);
      const expiryDate = new Date(year, parseInt(mm) - 1, parseInt(dd));
      
      setMrzData({
        surname: surname1,
        expiryDate: expiryDateRaw,
        expiryDateFormatted: expiryDate.toLocaleDateString('ru-RU'),
      });

      const answer1 = localStorage.getItem('answer1') || '';
      const answer2 = localStorage.getItem('answer2') || '';

      console.log('Answer1 from storage:', answer1);
      console.log('Surname1 from MRZ:', surname1);
      console.log('Expiry date:', expiryDate);

      const currentDate = new Date();
      const surnameMatch = answer1.toUpperCase() === surname1.toUpperCase();
      const documentValid = expiryDate > currentDate;

      const check1result = surnameMatch ? 'фамилия корректна' : 'фамилия не корректна';
      const check2result = documentValid ? 'документ действует' : 'документ не действует';

      localStorage.setItem('check1result1', check1result);
      localStorage.setItem('check2result1', check2result);

      setVerificationResults({
        surnameCheck: {
          passed: surnameMatch,
          message: check1result,
          answer1: answer1,
          surname1: surname1,
        },
        expiryCheck: {
          passed: documentValid,
          message: check2result,
          expiryDate: expiryDate.toLocaleDateString('ru-RU'),
          currentDate: currentDate.toLocaleDateString('ru-RU'),
        },
      });

      console.log('Verification results:', {
        check1result,
        check2result,
        surnameMatch,
        documentValid,
      });

    } catch (err) {
      console.error('Error parsing MRZ:', err);
      setError('Ошибка при обработке машиночитаемой зоны документа');
    }
  }, [contentData]);

  if (isLoadingList || isLoadingContent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" data-testid="loader-verification" />
          <p className="text-muted-foreground">Выполняется проверка соответствий...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-2xl w-full">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
            <XCircle className="w-12 h-12 text-destructive" />
            <p className="text-destructive text-center" data-testid="text-error">
              {error}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      <div className="absolute inset-0 border-[6px] border-primary pointer-events-none" />

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-24">
        <h1 
          className="text-3xl md:text-4xl font-semibold text-primary mb-12 text-center"
          data-testid="heading-verification"
        >
          Проверка соответствий
        </h1>

        <div className="w-full max-w-4xl space-y-6">
          {mrzData && (
            <Card>
              <CardHeader>
                <CardTitle>Данные из документа</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Фамилия (MRZ):</span>
                  <span className="font-mono font-semibold" data-testid="text-surname-mrz">
                    {mrzData.surname}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Срок действия:</span>
                  <span className="font-mono font-semibold" data-testid="text-expiry-date">
                    {mrzData.expiryDateFormatted}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {verificationResults && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {verificationResults.surnameCheck.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    Проверка 1: Соответствие фамилии
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Введенная фамилия:</span>
                    <span className="font-mono" data-testid="text-answer1">
                      {verificationResults.surnameCheck.answer1}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Фамилия в документе:</span>
                    <span className="font-mono" data-testid="text-surname1">
                      {verificationResults.surnameCheck.surname1}
                    </span>
                  </div>
                  <div className="pt-2 border-t">
                    <p 
                      className={`text-center font-semibold ${
                        verificationResults.surnameCheck.passed ? 'text-green-600' : 'text-destructive'
                      }`}
                      data-testid="text-check1-result"
                    >
                      {verificationResults.surnameCheck.message}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {verificationResults.expiryCheck.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    Проверка 2: Срок действия документа
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Дата истечения:</span>
                    <span className="font-mono" data-testid="text-expiry-check">
                      {verificationResults.expiryCheck.expiryDate}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Текущая дата:</span>
                    <span className="font-mono" data-testid="text-current-date">
                      {verificationResults.expiryCheck.currentDate}
                    </span>
                  </div>
                  <div className="pt-2 border-t">
                    <p 
                      className={`text-center font-semibold ${
                        verificationResults.expiryCheck.passed ? 'text-green-600' : 'text-destructive'
                      }`}
                      data-testid="text-check2-result"
                    >
                      {verificationResults.expiryCheck.message}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {verificationResults && (
          <div className="fixed bottom-6 right-6">
            <Button
              variant="default"
              size="lg"
              className="min-h-12 gap-2"
              onClick={() => {
                const check1result1 = localStorage.getItem('check1result1') || '';
                const check2result1 = localStorage.getItem('check2result1') || '';
                generateFinalResultsMutation.mutate({ check1result1, check2result1 });
              }}
              disabled={generateFinalResultsMutation.isPending}
              data-testid="button-next-final-results"
            >
              {generateFinalResultsMutation.isPending ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Загрузка...
                </>
              ) : (
                <>
                  Следующий шаг
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
