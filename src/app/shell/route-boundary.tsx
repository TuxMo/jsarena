import { Component, type ReactNode } from "react";
import EN from "../../core/ui/locale/frame.en.json";

type BoundaryState = { readonly broken: boolean };

export class RouteBoundary extends Component<{ readonly children: ReactNode }, BoundaryState> {
  override state: BoundaryState = { broken: false };

  static getDerivedStateFromError(): BoundaryState {
    return { broken: true };
  }

  override render(): ReactNode {
    return this.state.broken ? (
      <p className="notice" role="alert">
        {EN.app.pageBroke}
      </p>
    ) : (
      this.props.children
    );
  }
}
