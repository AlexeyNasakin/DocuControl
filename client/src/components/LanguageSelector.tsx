import { Button } from "@/components/ui/button";

interface LanguageSelectorProps {
  activeLanguage?: string;
}

export default function LanguageSelector({ activeLanguage = "RU" }: LanguageSelectorProps) {
  const languages = ["RO", "RU", "EN"];

  return (
    <div className="flex gap-2" data-testid="language-selector">
      {languages.map((lang) => (
        <Button
          key={lang}
          variant={lang === activeLanguage ? "default" : "outline"}
          size="sm"
          className="min-w-[48px] h-8 font-medium text-sm uppercase"
          data-testid={`button-lang-${lang.toLowerCase()}`}
          onClick={() => console.log(`Language ${lang} clicked (decorative)`)}
        >
          {lang}
        </Button>
      ))}
    </div>
  );
}
