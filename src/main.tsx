import { ServiceComposer } from "./app/services/composer";
import { Application } from "./app/shell/application";
import "./app/styles.css";

void new Application(document, () => new ServiceComposer().compose()).start();
