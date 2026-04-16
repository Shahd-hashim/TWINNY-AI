import twinnifyLogo from "@/assets/image.png";
import { cn } from "@/lib/utils";

interface TwinnifyLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
  sm: "h-6",
  md: "h-8",
  lg: "h-10",
  xl: "h-12",
};

export const TwinnifyLogo = ({ className, size = "md" }: TwinnifyLogoProps) => {
  return (
    <img 
      src={twinnifyLogo} 
      alt="Twinnify" 
      color="#004737"
      className={cn(sizeClasses[size], "w-auto object-contain", className)}
    />
  );
};
