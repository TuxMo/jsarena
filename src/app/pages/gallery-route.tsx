import { GalleryBrowser } from "../../features/gallery/browse/gallery-browser";
import { useServices } from "../services/services";

export function GalleryRoute() {
  const { client } = useServices();
  return <GalleryBrowser client={client} />;
}
