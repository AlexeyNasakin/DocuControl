import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ArrowDown } from "lucide-react";

interface Document {
  id: string;
  title: string;
  scanned: boolean;
  infoClicked: boolean;
}

export default function DocumentScanning() {
  const [, setLocation] = useLocation();
  const [documents, setDocuments] = useState<Document[]>([
    { id: "doc1", title: "1. Паспорт иностранного гражданина", scanned: false, infoClicked: false },
    { id: "doc2", title: "2. Удостоверение личности гражданина Молдовы, с которым происходит воссоединение", scanned: false, infoClicked: false },
    { id: "doc3", title: "", scanned: false, infoClicked: false },
  ]);

  const handleScan = (docId: string) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, scanned: true } : doc
      )
    );
    console.log(`Document ${docId} scanned`);
  };

  const handleInfo = (docId: string) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, infoClicked: !doc.infoClicked } : doc
      )
    );
    console.log(`Info button toggled for document ${docId}`);
  };

  const handleBack = () => {
    setLocation('/questions');
  };

  const handleNext = () => {
    console.log('Navigating to results (not yet implemented)');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Border frame */}
      <div className="absolute inset-0 border-[6px] border-primary pointer-events-none" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center px-4 pb-24 pt-8">
        {/* Instructions */}
        <div 
          className="w-full max-w-3xl border-2 border-primary bg-background rounded-lg p-6 mb-8"
          data-testid="instructions"
        >
          <p className="text-primary text-base md:text-lg leading-relaxed">
            Положите документ на стол, лицом вниз, нажмите кнопку «С». После завершения сканирования на экране будет подсвечен следующий документ. Положите на стол следующий документ и нажмите «С». Если документ отсутствует – нажмите кнопку со стрелкой вниз.
          </p>
        </div>

        {/* Document List */}
        <div className="flex flex-col gap-4 w-full max-w-3xl">
          {documents.map((doc, index) => (
            <div 
              key={doc.id}
              className="flex flex-col sm:flex-row items-center gap-3"
            >
              <div 
                className={`flex-1 h-20 rounded-xl border-2 border-border bg-background px-6 flex items-center justify-start ${
                  !doc.title ? 'opacity-40' : ''
                } ${doc.scanned ? 'bg-primary/5' : ''}`}
                data-testid={`document-${index + 1}`}
              >
                {doc.title && (
                  <p className="text-foreground text-left text-base">
                    {doc.title}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant={doc.scanned ? "default" : "outline"}
                  className="min-w-[64px] h-12 font-bold text-xl uppercase"
                  onClick={() => handleScan(doc.id)}
                  disabled={!doc.title}
                  data-testid={`button-scan-${doc.id}`}
                >
                  C
                </Button>
                <Button
                  variant={doc.infoClicked ? "default" : "outline"}
                  className="min-w-[64px] h-12"
                  onClick={() => handleInfo(doc.id)}
                  disabled={!doc.title}
                  data-testid={`button-info-${doc.id}`}
                >
                  <ArrowDown className="h-6 w-6" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer with navigation buttons */}
      <div className="absolute bottom-8 left-8 right-8 flex justify-between">
        <Button
          variant="default"
          size="icon"
          className="min-h-12 min-w-12"
          onClick={handleBack}
          data-testid="button-back"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>

        <Button
          variant="default"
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
