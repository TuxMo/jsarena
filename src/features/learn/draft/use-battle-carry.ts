import { useRef } from "react";
import { useNavigate } from "react-router";
import { useServices } from "../../../app/services/services";
import { BattleCarry, FirstUse, LessonCarry } from "./battle-carry";
export function useBattleCarry(): LessonCarry {
  const services = useServices();
  const navigate = useNavigate();
  const used = useRef(false);
  return new LessonCarry(new BattleCarry(services, navigate), new FirstUse(used));
}
