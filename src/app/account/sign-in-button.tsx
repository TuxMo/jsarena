import EN from "../../core/ui/locale/frame.en.json";
import { useAccountSession } from "./account-context";

export function SignInButton() {
  const session = useAccountSession();
  return (
    <button type="button" onClick={() => void session.signIn()}>
      {EN.account.signIn}
    </button>
  );
}
