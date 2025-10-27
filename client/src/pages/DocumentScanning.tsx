import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ArrowDown, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Document {
  id: string;
  title: string;
  scanned: boolean;
  infoClicked: boolean;
  uploading: boolean;
  uploadedFile?: string;
  isDragOver: boolean;
}

export default function DocumentScanning() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([
    { id: "doc1", title: "1. Паспорт иностранного гражданина", scanned: false, infoClicked: false, uploading: false, isDragOver: false },
    { id: "doc2", title: "2. Удостоверение личности гражданина Молдовы, с которым происходит воссоединение", scanned: false, infoClicked: false, uploading: false, isDragOver: false },
    { id: "doc3", title: "", scanned: false, infoClicked: false, uploading: false, isDragOver: false },
  ]);

  const fileInputRefs = {
    doc1: null as HTMLInputElement | null,
    doc2: null as HTMLInputElement | null,
    doc3: null as HTMLInputElement | null,
  };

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

  const uploadFile = async (docId: string, file: File) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, uploading: true } : doc
      )
    );

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/upload/${docId}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const result = await response.json();
      
      setDocuments(prev => 
        prev.map(doc => 
          doc.id === docId ? { 
            ...doc, 
            uploading: false, 
            scanned: true,
            uploadedFile: result.originalname 
          } : doc
        )
      );

      toast({
        title: "Файл загружен",
        description: `${result.originalname} успешно загружен`,
      });

      console.log(`File uploaded for ${docId}:`, result);
    } catch (error) {
      console.error("Upload error:", error);
      
      setDocuments(prev => 
        prev.map(doc => 
          doc.id === docId ? { ...doc, uploading: false } : doc
        )
      );

      toast({
        title: "Ошибка загрузки",
        description: "Не удалось загрузить файл. Попробуйте снова.",
        variant: "destructive",
      });
    }
  };

  const handleDragOver = (e: React.DragEvent, docId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, isDragOver: true } : doc
      )
    );
  };

  const handleDragLeave = (e: React.DragEvent, docId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, isDragOver: false } : doc
      )
    );
  };

  const handleDrop = async (e: React.DragEvent, docId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, isDragOver: false } : doc
      )
    );

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      await uploadFile(docId, file);
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>, docId: string) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      await uploadFile(docId, file);
    }
  };

  const handleDocumentClick = (docId: string) => {
    const key = docId as keyof typeof fileInputRefs;
    fileInputRefs[key]?.click();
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
                className={`flex-1 h-20 rounded-xl border-2 px-6 flex items-center justify-start transition-all cursor-pointer ${
                  !doc.title ? 'opacity-40 border-border bg-background' : ''
                } ${doc.scanned ? 'bg-primary/5 border-primary/30' : 'border-border bg-background'}
                ${doc.isDragOver ? 'border-primary border-dashed bg-primary/10 scale-[1.02]' : ''}
                ${doc.uploading ? 'opacity-60' : ''}`}
                data-testid={`document-${index + 1}`}
                onDragOver={(e) => doc.title && handleDragOver(e, doc.id)}
                onDragLeave={(e) => doc.title && handleDragLeave(e, doc.id)}
                onDrop={(e) => doc.title && handleDrop(e, doc.id)}
                onClick={() => doc.title && handleDocumentClick(doc.id)}
              >
                {doc.title && (
                  <>
                    <input
                      type="file"
                      ref={(el) => {
                        const key = doc.id as keyof typeof fileInputRefs;
                        fileInputRefs[key] = el;
                      }}
                      onChange={(e) => handleFileInputChange(e, doc.id)}
                      accept="image/*"
                      className="hidden"
                      data-testid={`file-input-${doc.id}`}
                    />
                    <div className="flex items-center justify-between w-full gap-2">
                      <p className="text-foreground text-left text-base flex-1">
                        {doc.title}
                      </p>
                      {doc.uploading && (
                        <Upload className="h-5 w-5 text-primary animate-pulse" />
                      )}
                      {doc.uploadedFile && !doc.uploading && (
                        <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                          {doc.uploadedFile}
                        </span>
                      )}
                    </div>
                  </>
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
