import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Sector from "./Sector";

const renderSector = (props: Parameters<typeof Sector>[0]) =>
  render(
    <svg>
      <Sector {...props} />
    </svg>
  );

describe("Sector Component", () => {
  it("renders the person name", () => {
    renderSector({ name: "Alice", index: 0, sectorAngle: 60, radius: 500 });
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });

  it("applies correct fill color, rotation, and SVG path for a sector", () => {
    const { container } = renderSector({
      name: "Bob",
      index: 1,
      sectorAngle: 90,
      radius: 500
    });

    const group = container.querySelector("g") as SVGGElement;
    const path = group.querySelector("path") as SVGPathElement;
    expect(group).toBeInTheDocument();
    expect(path).toBeInTheDocument();
    // Rotation = 1 * 90 - 90 / 2 = 45deg around center (250, 250)
    expect(group.getAttribute("transform")).toBe("rotate(45 250 250)");
    // For index 1 and sectorAngle 90: hue = 1 * 90 = 90
    expect(path.getAttribute("fill")).toBe("hsl(90, 100%, 45%)");
    // Path should start with M and have largeArcFlag 0 for 90 degrees (<= 180)
    expect(path.getAttribute("d")).toMatch(/^M /);
    expect(path.getAttribute("d")).toContain(" 0 0 1 ");
  });

  it("sets largeArcFlag to 1 when sectorAngle > 180", () => {
    const { container } = renderSector({
      name: "Charlie",
      index: 0,
      sectorAngle: 270,
      radius: 500
    });

    const path = container.querySelector("path") as SVGPathElement;
    // For 270 degrees (> 180), largeArcFlag should be 1
    expect(path.getAttribute("d")).toContain(" 0 1 1 ");
  });

  it("rotates the name text to counteract sector rotation", () => {
    renderSector({ name: "Dana", index: 2, sectorAngle: 120, radius: 400 });

    const nameElement = screen.getByText("Dana");
    expect(nameElement.getAttribute("transform")).toBe("rotate(60 200 200)");
    expect(nameElement.getAttribute("text-anchor")).toBe("end");
  });

  it("applies light text style for light backgrounds and dark text style for dark backgrounds", () => {
    // Yellow hue (60 deg) is a light background -> styles.light applied
    const { rerender } = renderSector({
      name: "Bright",
      index: 1,
      sectorAngle: 60,
      radius: 500
    });
    const brightName = screen.getByText("Bright");
    expect(brightName.getAttribute("class")).toContain("light");

    // Blue hue (240 deg) is a dark background -> styles.dark applied
    rerender(
      <svg>
        <Sector name="Dark" index={2} sectorAngle={120} radius={500} />
      </svg>
    );
    const darkName = screen.getByText("Dark");
    expect(darkName.getAttribute("class")).toContain("dark");
  });
});
