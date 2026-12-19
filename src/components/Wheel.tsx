import React, { useState, useEffect, useMemo } from "react";
import Sector from "./Sector";
import styles from "./Wheel.module.scss";

import { usePeople } from "../context/PeopleContext";

interface WheelProps {
  isSpinning: boolean;
  radius: number;
  resetTrigger: boolean;
  onSpin: () => void;
  onSpinEnd: (person: Person) => void;
}

const SPIN_DURATION = 1500; // in milliseconds

const Wheel: React.FC<WheelProps> = ({
  isSpinning,
  radius,
  onSpin,
  onSpinEnd,
  resetTrigger
}) => {
  const { people } = usePeople();
  const [rotation, setRotation] = useState(0);
  const [pendingWinner, setPendingWinner] = useState<Person | null>(null);
  const [prevResetTrigger, setPrevResetTrigger] = useState(resetTrigger);
  const enabledPeople = useMemo(() => people.filter(p => p.enabled), [people]);

  const sectorAngle =
    enabledPeople.length <= 1 ? 359.999 : 360 / enabledPeople.length;

  if (prevResetTrigger !== resetTrigger) {
    setPrevResetTrigger(resetTrigger);
    setRotation(0);
    setPendingWinner(null);
  }

  const handleWheelClick = () => {
    if (isSpinning || enabledPeople.length === 0) {
      return;
    }

    const winnerIndex = Math.floor(Math.random() * enabledPeople.length);
    const winner = enabledPeople[winnerIndex];
    const winnerAngle = winnerIndex * sectorAngle + sectorAngle / 2;
    const randomRotations = Math.floor(Math.random() * 3 + 2) * 360;
    const finalRotation = randomRotations - winnerAngle + sectorAngle / 2;

    setRotation(finalRotation);
    setPendingWinner(winner);
    onSpin();
  };

  useEffect(() => {
    if (!pendingWinner) {
      return;
    }

    const timer = setTimeout(() => {
      onSpinEnd(pendingWinner);
      setPendingWinner(null);
    }, SPIN_DURATION);

    return () => clearTimeout(timer);
  }, [pendingWinner, onSpinEnd]);

  return (
    <div className={styles.wheelWrapper}>
      <div
        className={styles.wheelContainer}
        onClick={handleWheelClick}
        data-testid="wheel-container"
      >
        <div className={styles.pointer}></div>
        <svg
          className={styles.wheel}
          data-testid="wheel"
          viewBox={`0 0 ${radius} ${radius}`}
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? `transform ${SPIN_DURATION / 1000}s ease-out`
              : "none"
          }}
        >
          {enabledPeople.map((person, index) => (
            <Sector
              key={person.id}
              person={person}
              index={index}
              radius={radius}
              sectorAngle={sectorAngle}
            />
          ))}
        </svg>
      </div>
      <div className={styles.caption}>Click to Spin!</div>
    </div>
  );
};

export default Wheel;
