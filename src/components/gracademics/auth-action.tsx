import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";

type ButtonProps = React.ComponentProps<typeof Button>;

/**
 * A session-aware action: signed-out visitors go to login (and come back to
 * returnTo); signed-in learners get the real action — never the login page.
 */
export function AuthAction({
  children,
  returnTo,
  to,
  onClick,
  demo,
  ...buttonProps
}: Omit<ButtonProps, "onClick" | "asChild" | "children"> & {
  children: ReactNode;
  returnTo: string;
  to?: string;
  onClick?: () => void;
  demo?: { title: string; description: string; link?: { to: string; label: string } };
}) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  if (loading) return <Button {...buttonProps} disabled>{children}</Button>;
  if (!user)
    return (
      <Button {...buttonProps} asChild>
        <Link to="/login" search={{ redirect: returnTo }}>{children}</Link>
      </Button>
    );
  if (to)
    return (
      <Button {...buttonProps} asChild>
        <Link to={to}>{children}</Link>
      </Button>
    );
  return (
    <>
      <Button {...buttonProps} onClick={() => (demo ? setOpen(true) : onClick?.())}>{children}</Button>
      {demo && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogTitle>{demo.title}</DialogTitle>
            <DialogDescription>{demo.description}</DialogDescription>
            {demo.link && (
              <Button asChild><Link to={demo.link.to}>{demo.link.label}</Link></Button>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
