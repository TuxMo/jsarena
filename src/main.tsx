import { ServiceComposer } from "./app/services/composer";
import { Application } from "./app/shell/application";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/source-serif-4/latin-700.css";
import "./app/styles.css";

void new Application(document, () => new ServiceComposer().compose()).start();
