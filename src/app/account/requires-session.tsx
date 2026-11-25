import type { ReactNode } from "react";
import EN from "../../core/ui/locale/frame.en.json";
import { useAccount } from "./account-context";
import { SignInButton } from "./sign-in-button";

export type RequiresSessionProps = {
  readonly action: string;
  readonly children: ReactNode;
};

export function RequiresSession({ action, children }: RequiresSessionProps) {
  const account = useAccount();
  return account.isSignedIn() ? children : <SignInPrompt action={action} />;
}

export function SignInPrompt({ action }: { readonly action: string }) {
  return (
    <div className="sign-in-prompt">
      <p>{`${EN.account.signInTo} ${action}.`}</p>
      <SignInButton />
    </div>
  );
}
