import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

const adminButtonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 shadow-soft hover:shadow-medium",
  {
    variants: {
      variant: {
        primary: "bg-primary hover:bg-primary-dark text-primary-foreground",
        edit: "bg-info hover:bg-info/90 text-info-foreground",
        delete: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
        success: "bg-success hover:bg-success/90 text-success-foreground",
        secondary: "bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-lg px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface AdminButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof adminButtonVariants> {}

const AdminButton = forwardRef<HTMLButtonElement, AdminButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(adminButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
AdminButton.displayName = "AdminButton";

export { AdminButton, adminButtonVariants };