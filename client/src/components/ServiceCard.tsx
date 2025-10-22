interface ServiceCardProps {
  title?: string;
  onClick?: () => void;
  isPlaceholder?: boolean;
}

export default function ServiceCard({ title, onClick, isPlaceholder = false }: ServiceCardProps) {
  if (isPlaceholder) {
    return (
      <button
        disabled
        className="w-full max-w-md h-20 rounded-xl border-2 border-dashed border-border bg-muted/40 opacity-60 cursor-not-allowed"
        data-testid="card-service-placeholder"
      >
        {/* Empty placeholder */}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-full max-w-md h-20 rounded-xl border-[3px] border-primary bg-background text-primary font-medium text-lg text-center px-6 py-4 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] hover-elevate active-elevate-2"
      data-testid="card-service-active"
    >
      {title}
    </button>
  );
}
