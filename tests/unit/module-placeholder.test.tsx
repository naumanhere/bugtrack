import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ModulePlaceholder } from "@/components/module-placeholder";

describe("ModulePlaceholder", () => {
  it("renders the module title and description", () => {
    render(
      <ModulePlaceholder
        title="Projects"
        description="Project management will be added later."
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Projects" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Project management will be added later."),
    ).toBeInTheDocument();
  });
});
