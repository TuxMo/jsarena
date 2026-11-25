import EN from "../../core/ui/locale/frame.en.json";
import { useAccountSession } from "./account-context";

export function SignOutButton() {
  const session = useAccountSession();
  return (
    <button type="button" onClick={() => void session.signOut()}>
      {EN.account.signOut}
    </button>
  );
}
