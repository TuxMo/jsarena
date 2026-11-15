import { useParams } from "react-router";
import { BotPage } from "../../features/gallery/bot/bot-page";
import { RouteParameter } from "../routes/app-route";
import { useServices } from "../services/services";

export function BotRoute() {
  const { client } = useServices();
  const itemId = useParams()[RouteParameter.ITEM_ID.name] as string;
  return <BotPage client={client} itemId={itemId} />;
}
