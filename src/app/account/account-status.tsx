import { useNotice } from "./account-context";

export function AccountStatus() {
  const notice = useNotice();
  return (
    <p className={notice.isShown() ? "notice" : undefined} role="status">
      {notice.text()}
    </p>
  );
}
