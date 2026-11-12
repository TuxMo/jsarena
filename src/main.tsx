import { createServices } from "./app/services";
import { boot } from "./app/shell/boot";
import "./app/styles.css";

void boot(document, () => createServices());
