import React, { useState, useEffect } from "react";
import styles from "./Sector.module.scss";
import { hslColorString, isDarkColor } from "../utils/color";
import { usePeople } from "../context/PeopleContext";
import { getPersonAbbreviation } from "../utils/abbreviate";

/**
 * @see https://en.wikipedia.org/wiki/Circular_sector
 */
interface SectorProps {
  person?: Person;
  name?: string;
  index: number;
  sectorAngle: number;
  radius: number;
}

const toRadians = (angle: number): number => {
  return angle * (Math.PI / 180);
};

const pointToPathString = (point: { x: number; y: number }): string => {
  return `${point.x} ${point.y}`;
};

const Sector: React.FC<SectorProps> = ({
  person,
  name,
  index,
  radius,
  sectorAngle
}) => {
  const { people } = usePeople();
  const [isMobile, setIsMobile] = useState<boolean>(
    () => window.innerWidth <= 768
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const displayName = person
    ? isMobile
      ? getPersonAbbreviation(person, people)
      : person.name
    : (name ?? "");

  const color = hslColorString(Math.floor(index * sectorAngle));

  /**
   * Calculates the coordinates of a point on the circumference of the circle at a given angle.
   * @param angle - the angle (in degrees on a unit circle) at which to calculate the point
   * @returns an {x, y} point on the circumference of the circle at the given angle, starting from the center of the circle as (0, 0)
   * @see https://en.wikipedia.org/wiki/Polar_coordinate_system
   */
  const pointAtAngle = (angle: number): { x: number; y: number } => {
    const angleRadians = toRadians(angle);
    let x = radius + radius * Math.cos(angleRadians);
    let y = radius + radius * Math.sin(angleRadians);

    // divide by 2 since we're starting from the center
    x /= 2;
    y /= 2;

    // to 3 decimal places
    x = Math.round(x * 1000) / 1000;
    y = Math.round(y * 1000) / 1000;

    return { x, y };
  };

  const half = radius / 2;
  const center = pointToPathString({ x: half, y: half });
  const arcStartPoint = pointAtAngle(0);
  const arcEndPoint = pointAtAngle(sectorAngle);
  const largeArcFlag = sectorAngle > 180 ? 1 : 0;

  const path = [
    `M ${center}`,
    `L ${pointToPathString(arcStartPoint)}`,
    `A ${half} ${half} 0 ${largeArcFlag} 1 ${pointToPathString(arcEndPoint)}`,
    "Z"
  ].join(" ");

  return (
    <g
      className={styles.slice}
      // rotate the sector by the appropriate amount based on its index and the sector angle,
      // so that it is positioned correctly on the wheel
      transform={`rotate(${index * sectorAngle - sectorAngle / 2} ${half} ${half})`}
    >
      <path d={path} fill={color} />
      {/* the name of the person, centered in the sector */}
      <text
        className={`${styles.name} ${isDarkColor(color) ? styles.dark : styles.light}`}
        x={radius - 32}
        y={half}
        textAnchor="end"
        dominantBaseline="central"
        // counteract the rotation of the sector when it's added to the wheel by rotating back a little bit, so that the text is always horizontal
        transform={`rotate(${sectorAngle / 2} ${half} ${half})`}
      >
        {displayName}
      </text>
    </g>
  );
};

export default Sector;
