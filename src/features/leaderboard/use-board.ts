import type { ApiClient } from "../../app/api/client";
import { usePages } from "../../app/remote/page/use-pages";
import { Board } from "./board";
import { BoardPaging } from "./board-pages";
export function useBoard(client: ApiClient): Board {
  return new Board(usePages(client, BoardPaging.API));
}
