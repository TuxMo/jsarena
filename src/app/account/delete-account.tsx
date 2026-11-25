import EN from "../../core/ui/locale/frame.en.json";
import { useFlag } from "../state/use-flag";
import { Confirm } from "../workbench/confirm/confirm";
import { useAccountSession } from "./account-context";
export function DeleteAccount() {
  const asking = useFlag();
  return asking.isRaised() ? (
    <DeleteConfirm onFinish={() => asking.lower()} />
  ) : (
    <DeleteButton onAsk={() => asking.raise()} />
  );
}
export function DeleteConfirm({ onFinish }: { readonly onFinish: () => void }) {
  const session = useAccountSession();
  const confirm = async () => {
    await session.deleteAccount();
    onFinish();
  };
  return (
    <Confirm
      question={EN.account.deleteQuestion}
      confirmLabel={EN.account.deleteConfirm}
      keepLabel={EN.account.deleteKeep}
      onConfirm={() => void confirm()}
      onCancel={onFinish}
    />
  );
}
export function DeleteButton({ onAsk }: { readonly onAsk: () => void }) {
  return (
    <button type="button" onClick={onAsk}>
      {EN.account.deleteAccount}
    </button>
  );
}
