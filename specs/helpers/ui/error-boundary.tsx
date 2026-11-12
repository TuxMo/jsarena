import { Component, type ReactNode } from "react";

type BoundaryState = { readonly message: string | undefined };

export class ErrorCatcher extends Component<{ readonly children: ReactNode }, BoundaryState> {
  override state: BoundaryState = { message: undefined };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { message: error.message };
  }

  override render(): ReactNode {
    return this.state.message === undefined ? (
      this.props.children
    ) : (
      <p role="alert">{this.state.message}</p>
    );
  }
}
