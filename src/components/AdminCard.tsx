import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface AdminCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const AdminCard = forwardRef<HTMLDivElement, AdminCardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg bg-card border border-border shadow-soft hover:shadow-medium transition-shadow duration-200 animate-scale-in",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
AdminCard.displayName = "AdminCard";

interface AdminCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

const AdminCardHeader = forwardRef<HTMLDivElement, AdminCardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
);
AdminCardHeader.displayName = "AdminCardHeader";

interface AdminCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

const AdminCardTitle = forwardRef<HTMLParagraphElement, AdminCardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-lg font-semibold leading-none tracking-tight text-card-foreground", className)}
      {...props}
    />
  )
);
AdminCardTitle.displayName = "AdminCardTitle";

interface AdminCardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

const AdminCardContent = forwardRef<HTMLDivElement, AdminCardContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  )
);
AdminCardContent.displayName = "AdminCardContent";

export { AdminCard, AdminCardHeader, AdminCardTitle, AdminCardContent };