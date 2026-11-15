import { useAccount } from "./account-context";
import { DeleteAccount } from "./delete-account";
import { SignOutButton } from "./sign-out-button";
export function SignedInControls() {
  const account = useAccount();
  const standing = account.standing();
  return (
    <div className="button-row">
      <span>{standing.label()}</span>
      <SignOutButton />
      <DeleteAccount />
    </div>
  );
}
