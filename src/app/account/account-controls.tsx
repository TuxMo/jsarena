import { Suspense } from "react";
import { LazyView } from "../routes/lazy-view";
import { useAccount } from "./account-context";
import { AccountStatus } from "./account-status";
import { SignInButton } from "./sign-in-button";
export function AccountControls() {
  const account = useAccount();
  return (
    <div className="account-controls">
      <AccountStatus />
      <Suspense fallback={null}>
        {account.isSignedIn() ? LazyView.SIGNED_IN_CONTROLS.element() : <SignInButton />}
      </Suspense>
    </div>
  );
}
