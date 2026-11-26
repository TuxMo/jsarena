import { MediaQuery } from "../../../app/shell/media/media-query";
import { useMediaQuery } from "../../../app/shell/media/use-media-query";
import { OpponentButton } from "./opponent-button";
import { type OpponentPickerProps, OpponentRoster } from "./opponent-picker";

export type ResponsiveOpponentProps = { readonly choice: OpponentPickerProps };

export function ResponsiveOpponent({ choice }: ResponsiveOpponentProps) {
  const phone = useMediaQuery(MediaQuery.PHONE);
  if (phone) {
    return (
      <div className="phone-opponent-rail">
        <OpponentRoster {...choice} />
      </div>
    );
  }
  return <OpponentButton {...choice} />;
}
