import { useNavigate } from "react-router";
import { useServices } from "../../../../app/services/services";
import { StartFromBot } from "./from-bot";
import { StartAction } from "./start-action";

export function useStart(): StartAction {
  const services = useServices();
  return new StartAction(new StartFromBot(services), useNavigate());
}
